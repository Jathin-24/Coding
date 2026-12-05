from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os, uuid, zipfile, io, shutil, subprocess, json, re
from PIL import Image
import pypdf
from pypdf.generic import RectangleObject
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, letter
from reportlab.lib.units import inch
from reportlab.lib.utils import ImageReader
import img2pdf
import pikepdf
import importlib
import pdfplumber
from pptx import Presentation
from pptx.util import Inches, Pt
import openpyxl
from openpyxl import Workbook

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'static/uploads'
OUTPUT_FOLDER = 'static/output'
MAX_CONTENT_LENGTH = 100 * 1024 * 1024  # 100MB

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

def get_unique_path(folder, filename):
    name, ext = os.path.splitext(filename)
    unique = f"{name}_{uuid.uuid4().hex[:8]}{ext}"
    return os.path.join(folder, unique), unique

def make_output_filename(filename, suffix, ext=None):
    base, original_ext = os.path.splitext(filename)
    safe_base = re.sub(r'[^A-Za-z0-9_.-]', '_', base)
    if ext:
        ext = ext if ext.startswith('.') else f'.{ext}'
    else:
        ext = original_ext or '.png'
    return f"{safe_base}{suffix}{ext}"

def package_files_as_zip(file_entries, base_name):
    zip_path, zip_name = get_unique_path(OUTPUT_FOLDER, f"{base_name}.zip")
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for path, archive_name in file_entries:
            zf.write(path, arcname=archive_name)
    return zip_name

def parse_page_selection(page_str, total_pages):
    pages = []
    for part in str(page_str).split(','):
        part = part.strip()
        if not part:
            continue
        if part.lower() == 'all':
            pages.extend(range(1, total_pages + 1))
            continue
        if '-' in part:
            start, end = part.split('-', 1)
            try:
                start = int(start.strip())
                end = int(end.strip())
            except ValueError:
                continue
            if start > end:
                start, end = end, start
            pages.extend(range(max(1, start), min(total_pages, end) + 1))
        else:
            try:
                page = int(part)
            except ValueError:
                continue
            if 1 <= page <= total_pages:
                pages.append(page)
    return [p - 1 for p in pages if 1 <= p <= total_pages]


def find_libreoffice():
    for name in ('soffice', 'libreoffice'):
        path = shutil.which(name)
        if path:
            return path
    return None


def libreoffice_convert(input_path, output_dir, output_format):
    binary = find_libreoffice()
    if not binary:
        raise FileNotFoundError('LibreOffice/soffice not found on system PATH')
    subprocess.run([binary, '--headless', '--convert-to', output_format, '--outdir', output_dir, input_path], check=True)
    base = os.path.splitext(os.path.basename(input_path))[0]
    return os.path.join(output_dir, f'{base}.{output_format}')


def extract_pdf_text(path):
    try:
        with pdfplumber.open(path) as pdf:
            return '\n'.join(page.extract_text() or '' for page in pdf.pages)
    except Exception:
        reader = pypdf.PdfReader(path)
        text = []
        for page in reader.pages:
            text.append(page.extract_text() or '')
        return '\n'.join(text)

# ─── ROUTES ───────────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return send_file(os.path.join(app.root_path, 'index.html'))

# ─── IMAGE: RESIZE ────────────────────────────────────────────────────────────

@app.route('/api/image/resize', methods=['POST'])
def image_resize():
    files = request.files.getlist('files')
    if not files:
        single = request.files.get('file')
        files = [single] if single else []

    width = int(request.form.get('width', 0))
    height = int(request.form.get('height', 0))
    maintain_ratio = request.form.get('maintain_ratio', 'true') == 'true'
    unit = request.form.get('unit', 'px')  # px or percent
    package_zip = request.form.get('package_zip', 'false') == 'true'

    if not files or not files[0]:
        return jsonify({'error': 'No file provided'}), 400

    results = []
    outputs = []

    for file in files:
        img = Image.open(file)
        orig_w, orig_h = img.size
        target_w, target_h = width, height

        if unit == 'percent':
            target_w = int(orig_w * target_w / 100)
            target_h = int(orig_h * target_h / 100)

        if maintain_ratio:
            if target_w and not target_h:
                ratio = target_w / orig_w
                target_h = int(orig_h * ratio)
            elif target_h and not target_w:
                ratio = target_h / orig_h
                target_w = int(orig_w * ratio)
            elif target_w and target_h:
                ratio = min(target_w / orig_w, target_h / orig_h)
                target_w = int(orig_w * ratio)
                target_h = int(orig_h * ratio)

        if not target_w:
            target_w = orig_w
        if not target_h:
            target_h = orig_h

        resized = img.resize((target_w, target_h), Image.LANCZOS)
        ext = os.path.splitext(file.filename)[1].lower() or '.png'
        fmt_map = {'.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG', '.webp': 'WEBP', '.bmp': 'BMP'}
        fmt = fmt_map.get(ext, 'PNG')
        if fmt == 'JPEG' and resized.mode in ('RGBA', 'P'):
            resized = resized.convert('RGB')

        output_name = make_output_filename(file.filename, '_resized', ext)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, output_name)
        resized.save(out_path, fmt)
        outputs.append({'name': out_name, 'path': out_path, 'width': target_w, 'height': target_h,
                        'original_width': orig_w, 'original_height': orig_h})
        results.append({'name': out_name, 'width': target_w, 'height': target_h,
                        'original_width': orig_w, 'original_height': orig_h})

    if len(outputs) == 1 and not package_zip:
        return jsonify({'success': True, 'file': outputs[0]['name'], 'width': outputs[0]['width'],
                        'height': outputs[0]['height'], 'original_width': outputs[0]['original_width'],
                        'original_height': outputs[0]['original_height']})

    if package_zip or len(outputs) > 1:
        zip_name = package_files_as_zip([(item['path'], item['name']) for item in outputs], 'resized_images')
        return jsonify({'success': True, 'file': zip_name, 'files': [item['name'] for item in outputs],
                        'package': True, 'results': results})

    return jsonify({'success': True, 'files': [item['name'] for item in outputs], 'results': results})

# ─── IMAGE: COMPRESS ──────────────────────────────────────────────────────────

@app.route('/api/image/compress', methods=['POST'])
def image_compress():
    files = request.files.getlist('files')
    if not files:
        single = request.files.get('file')
        files = [single] if single else []

    quality = int(request.form.get('quality', 75))
    output_format = request.form.get('format', 'same')
    package_zip = request.form.get('package_zip', 'false') == 'true'

    if not files or not files[0]:
        return jsonify({'error': 'No file provided'}), 400

    outputs = []
    for file in files:
        img = Image.open(file)
        ext = os.path.splitext(file.filename)[1].lower() or '.jpg'
        if output_format != 'same':
            ext = f'.{output_format}'

        fmt_map = {'.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG', '.webp': 'WEBP'}
        fmt = fmt_map.get(ext, 'JPEG')

        if fmt == 'JPEG' and img.mode in ('RGBA', 'P'):
            img = img.convert('RGB')

        save_kwargs = {'optimize': True}
        if fmt == 'JPEG':
            save_kwargs['quality'] = quality
            save_kwargs['progressive'] = True
        elif fmt == 'PNG':
            save_kwargs['compress_level'] = max(1, min(9, (100 - quality) // 11))
        elif fmt == 'WEBP':
            save_kwargs['quality'] = quality

        output_name = make_output_filename(file.filename, '_compressed', ext)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, output_name)
        img.save(out_path, fmt, **save_kwargs)
        new_size = os.path.getsize(out_path)
        outputs.append({'name': out_name, 'path': out_path, 'new_size_kb': round(new_size/1024, 1)})

    if len(outputs) == 1 and not package_zip:
        return jsonify({'success': True, 'file': outputs[0]['name'], 'new_size_kb': outputs[0]['new_size_kb']})

    if package_zip or len(outputs) > 1:
        zip_name = package_files_as_zip([(item['path'], item['name']) for item in outputs], 'compressed_images')
        return jsonify({'success': True, 'file': zip_name, 'files': [item['name'] for item in outputs], 'package': True})

    return jsonify({'success': True, 'files': [item['name'] for item in outputs]})

# ─── IMAGE: CONVERT FORMAT ────────────────────────────────────────────────────

@app.route('/api/image/convert', methods=['POST'])
def image_convert():
    files = request.files.getlist('files')
    if not files:
        single = request.files.get('file')
        files = [single] if single else []

    target_format = request.form.get('format', 'png').lower()
    package_zip = request.form.get('package_zip', 'false') == 'true'

    if not files or not files[0]:
        return jsonify({'error': 'No file provided'}), 400

    fmt_map = {'jpg': 'JPEG', 'jpeg': 'JPEG', 'png': 'PNG', 'webp': 'WEBP',
               'bmp': 'BMP', 'gif': 'GIF', 'tiff': 'TIFF', 'ico': 'ICO'}
    fmt = fmt_map.get(target_format, 'PNG')

    outputs = []
    for file in files:
        img = Image.open(file)
        if fmt == 'JPEG' and img.mode in ('RGBA', 'P', 'LA'):
            bg = Image.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'P':
                img = img.convert('RGBA')
            if img.mode in ('RGBA', 'LA'):
                bg.paste(img, mask=img.split()[-1])
            else:
                bg.paste(img)
            img = bg

        output_name = make_output_filename(file.filename, f'_converted', target_format)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, output_name)
        img.save(out_path, fmt)
        outputs.append({'name': out_name, 'path': out_path})

    if len(outputs) == 1 and not package_zip:
        return jsonify({'success': True, 'file': outputs[0]['name']})

    if package_zip or len(outputs) > 1:
        zip_name = package_files_as_zip([(item['path'], item['name']) for item in outputs], 'converted_images')
        return jsonify({'success': True, 'file': zip_name, 'files': [item['name'] for item in outputs], 'package': True})

    return jsonify({'success': True, 'files': [item['name'] for item in outputs]})

# ─── IMAGE: CROP ──────────────────────────────────────────────────────────────

@app.route('/api/image/crop', methods=['POST'])
def image_crop():
    file = request.files.get('file')
    x = int(request.form.get('x', 0))
    y = int(request.form.get('y', 0))
    w = int(request.form.get('w', 0))
    h = int(request.form.get('h', 0))

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    img = Image.open(file)
    if not w: w = img.width - x
    if not h: h = img.height - y
    cropped = img.crop((x, y, x + w, y + h))

    ext = os.path.splitext(file.filename)[1].lower() or '.png'
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, f"cropped{ext}")
    fmt = 'JPEG' if ext in ('.jpg', '.jpeg') else 'PNG'
    if fmt == 'JPEG' and cropped.mode in ('RGBA', 'P'):
        cropped = cropped.convert('RGB')
    cropped.save(out_path, fmt)

    return jsonify({'success': True, 'file': out_name,
                    'width': cropped.width, 'height': cropped.height})

# ─── IMAGE: ROTATE/FLIP ───────────────────────────────────────────────────────

@app.route('/api/image/rotate', methods=['POST'])
def image_rotate():
    file = request.files.get('file')
    angle = float(request.form.get('angle', 90))
    flip = request.form.get('flip', 'none')  # none, horizontal, vertical

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    img = Image.open(file)
    if flip == 'horizontal':
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    elif flip == 'vertical':
        img = img.transpose(Image.FLIP_TOP_BOTTOM)
    if angle:
        img = img.rotate(-angle, expand=True)

    ext = os.path.splitext(file.filename)[1].lower() or '.png'
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, f"rotated{ext}")
    fmt = 'JPEG' if ext in ('.jpg', '.jpeg') else 'PNG'
    if fmt == 'JPEG' and img.mode in ('RGBA', 'P'):
        img = img.convert('RGB')
    img.save(out_path, fmt)

    return jsonify({'success': True, 'file': out_name})

# ─── IMAGE → PDF ──────────────────────────────────────────────────────────────

@app.route('/api/image/to-pdf', methods=['POST'])
def image_to_pdf():
    files = request.files.getlist('files')
    if not files:
        return jsonify({'error': 'No files provided'}), 400

    img_paths = []
    for f in files:
        tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}{os.path.splitext(f.filename)[1]}")
        f.save(tmp)
        # Convert to RGB JPEG for img2pdf compatibility
        img = Image.open(tmp)
        if img.mode in ('RGBA', 'P', 'LA'):
            bg = Image.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'P': img = img.convert('RGBA')
            if img.mode in ('RGBA', 'LA'):
                bg.paste(img, mask=img.split()[-1])
            else:
                bg.paste(img)
            img = bg
        elif img.mode != 'RGB':
            img = img.convert('RGB')
        jpg_path = tmp.rsplit('.', 1)[0] + '_conv.jpg'
        img.save(jpg_path, 'JPEG', quality=95)
        img_paths.append(jpg_path)
        os.remove(tmp)

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'images.pdf')
    with open(out_path, 'wb') as f:
        f.write(img2pdf.convert(img_paths))

    for p in img_paths:
        try: os.remove(p)
        except: pass

    return jsonify({'success': True, 'file': out_name})

# ─── PDF: MERGE ───────────────────────────────────────────────────────────────

@app.route('/api/pdf/merge', methods=['POST'])
def pdf_merge():
    files = request.files.getlist('files')
    if len(files) < 2:
        return jsonify({'error': 'Need at least 2 PDF files'}), 400

    writer = pypdf.PdfWriter()
    tmp_paths = []
    for f in files:
        tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
        f.save(tmp)
        tmp_paths.append(tmp)
        reader = pypdf.PdfReader(tmp)
        for page in reader.pages:
            writer.add_page(page)

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'merged.pdf')
    with open(out_path, 'wb') as f:
        writer.write(f)

    for p in tmp_paths:
        try: os.remove(p)
        except: pass

    return jsonify({'success': True, 'file': out_name, 'pages': len(writer.pages)})

# ─── PDF: SPLIT ───────────────────────────────────────────────────────────────

@app.route('/api/pdf/split', methods=['POST'])
def pdf_split():
    file = request.files.get('file')
    mode = request.form.get('mode', 'all')  # all, range, every_n
    ranges = request.form.get('ranges', '')
    every_n = int(request.form.get('every_n', 1))

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    reader = pypdf.PdfReader(tmp)
    total = len(reader.pages)

    zip_buf = io.BytesIO()
    output_files = []

    with zipfile.ZipFile(zip_buf, 'w', zipfile.ZIP_DEFLATED) as zf:
        if mode == 'all':
            for i, page in enumerate(reader.pages):
                w = pypdf.PdfWriter()
                w.add_page(page)
                buf = io.BytesIO()
                w.write(buf)
                zf.writestr(f'page_{i+1}.pdf', buf.getvalue())
                output_files.append(f'page_{i+1}.pdf')

        elif mode == 'range' and ranges:
            parts = [r.strip() for r in ranges.split(',')]
            for part in parts:
                if '-' in part:
                    s, e = part.split('-')
                    start, end = int(s)-1, int(e)-1
                else:
                    start = end = int(part)-1
                w = pypdf.PdfWriter()
                for i in range(max(0,start), min(total, end+1)):
                    w.add_page(reader.pages[i])
                buf = io.BytesIO()
                w.write(buf)
                fname = f'pages_{start+1}-{end+1}.pdf'
                zf.writestr(fname, buf.getvalue())
                output_files.append(fname)

        elif mode == 'every_n':
            chunks = range(0, total, every_n)
            for idx, start in enumerate(chunks):
                end = min(start + every_n, total)
                w = pypdf.PdfWriter()
                for i in range(start, end):
                    w.add_page(reader.pages[i])
                buf = io.BytesIO()
                w.write(buf)
                fname = f'part_{idx+1}_pages_{start+1}-{end}.pdf'
                zf.writestr(fname, buf.getvalue())
                output_files.append(fname)

    zip_buf.seek(0)
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'split_pages.zip')
    with open(out_path, 'wb') as f:
        f.write(zip_buf.getvalue())

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name,
                    'total_pages': total, 'output_files': output_files})

# ─── PDF: ORGANIZE ──────────────────────────────────────────────────────────

@app.route('/api/pdf/organize', methods=['POST'])
def pdf_organize():
    file = request.files.get('file')
    pages = request.form.get('pages', '').strip()

    if not file or not pages:
        return jsonify({'error': 'No file or page order provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    reader = pypdf.PdfReader(tmp)
    total = len(reader.pages)

    selected = parse_page_selection(pages, total)
    if not selected:
        return jsonify({'error': 'Invalid page selection'}), 400

    writer = pypdf.PdfWriter()
    for idx in selected:
        writer.add_page(reader.pages[idx])

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'organized.pdf')
    with open(out_path, 'wb') as f:
        writer.write(f)

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name,
                    'selected_pages': len(selected), 'total_pages': total})

# ─── PDF: COMPRESS ────────────────────────────────────────────────────────────

@app.route('/api/pdf/compress', methods=['POST'])
def pdf_compress():
    file = request.files.get('file')
    level = request.form.get('level', 'medium')  # low, medium, high

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    orig_size = os.path.getsize(tmp)

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'compressed.pdf')

    quality_map = {'low': 90, 'medium': 60, 'high': 30}
    img_quality = quality_map.get(level, 60)

    try:
        pdf = pikepdf.open(tmp)
        # Compress images inside the PDF
        for page in pdf.pages:
            if '/Resources' in page:
                resources = page['/Resources']
                if '/XObject' in resources:
                    xobjects = resources['/XObject']
                    for name in xobjects:
                        xobj = xobjects[name]
                        if xobj.get('/Subtype') == '/Image':
                            try:
                                # Re-compress image streams
                                raw = xobj.read_raw_bytes()
                                if len(raw) > 1024:
                                    img_data = xobj.read_bytes()
                                    w = int(xobj['/Width'])
                                    h = int(xobj['/Height'])
                                    cs = str(xobj.get('/ColorSpace', '/DeviceRGB'))
                                    mode = 'RGB' if 'RGB' in cs else 'L'
                                    try:
                                        img = Image.frombytes(mode, (w, h), img_data)
                                        buf = io.BytesIO()
                                        img.save(buf, 'JPEG', quality=img_quality)
                                        buf.seek(0)
                                        xobj.write(buf.read(), filter=pikepdf.Name('/DCTDecode'))
                                    except:
                                        pass
                            except:
                                pass

        pdf.save(out_path, compress_streams=True, recompress_flate=True,
                 object_stream_mode=pikepdf.ObjectStreamMode.generate)
        pdf.close()
    except Exception as e:
        # Fallback: just copy with pypdf compression
        reader = pypdf.PdfReader(tmp)
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            page.compress_content_streams()
            writer.add_page(page)
        with open(out_path, 'wb') as f:
            writer.write(f)

    new_size = os.path.getsize(out_path)
    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name,
                    'original_size': orig_size, 'new_size': new_size,
                    'original_kb': round(orig_size/1024, 1),
                    'new_kb': round(new_size/1024, 1),
                    'savings_pct': round((1 - new_size/orig_size)*100, 1) if orig_size > 0 else 0})

# ─── PDF: ROTATE PAGES ────────────────────────────────────────────────────────

@app.route('/api/pdf/rotate', methods=['POST'])
def pdf_rotate():
    file = request.files.get('file')
    angle = int(request.form.get('angle', 90))
    pages_str = request.form.get('pages', 'all')

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    reader = pypdf.PdfReader(tmp)
    writer = pypdf.PdfWriter()
    total = len(reader.pages)

    if pages_str == 'all':
        target_pages = set(range(total))
    else:
        target_pages = set()
        for part in pages_str.split(','):
            part = part.strip()
            if '-' in part:
                s, e = part.split('-')
                target_pages.update(range(int(s)-1, int(e)))
            else:
                target_pages.add(int(part)-1)

    for i, page in enumerate(reader.pages):
        if i in target_pages:
            page.rotate(angle)
        writer.add_page(page)

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'rotated.pdf')
    with open(out_path, 'wb') as f:
        writer.write(f)

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name, 'pages': total})

# ─── PDF: EXTRACT PAGES ───────────────────────────────────────────────────────

@app.route('/api/pdf/extract', methods=['POST'])
def pdf_extract():
    file = request.files.get('file')
    pages_str = request.form.get('pages', '')

    if not file or not pages_str:
        return jsonify({'error': 'No file or pages provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    reader = pypdf.PdfReader(tmp)
    total = len(reader.pages)
    writer = pypdf.PdfWriter()

    target_pages = set()
    for part in pages_str.split(','):
        part = part.strip()
        if '-' in part:
            s, e = part.split('-')
            target_pages.update(range(int(s)-1, int(e)))
        else:
            target_pages.add(int(part)-1)

    for i in sorted(target_pages):
        if 0 <= i < total:
            writer.add_page(reader.pages[i])

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'extracted.pdf')
    with open(out_path, 'wb') as f:
        writer.write(f)

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name, 'extracted_pages': len(writer.pages)})


# ─── PDF: TO JPG / EXTRACT IMAGES ─────────────────────────────────────────────

@app.route('/api/pdf/to-jpg', methods=['POST'])
def pdf_to_jpg():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    images = []
    # Try extracting embedded images via pikepdf
    try:
        pdf = pikepdf.open(tmp)
        for p in pdf.pages:
            if '/Resources' in p:
                resources = p['/Resources']
                if '/XObject' in resources:
                    xobjects = resources['/XObject']
                    for name in xobjects:
                        xobj = xobjects[name]
                        try:
                            if xobj.get('/Subtype') == '/Image':
                                data = xobj.read_bytes()
                                try:
                                    img = Image.open(io.BytesIO(data))
                                    buf = io.BytesIO()
                                    img.convert('RGB').save(buf, 'JPEG', quality=95)
                                    images.append(buf.getvalue())
                                except Exception:
                                    # raw streams may not be directly decodable
                                    pass
                        except Exception:
                            pass
        pdf.close()
    except Exception:
        pass

    # If no embedded images found, try rendering pages via pdf2image (requires poppler)
    if not images:
        if importlib.util.find_spec('pdf2image'):
            try:
                from pdf2image import convert_from_path
                pages = convert_from_path(tmp)
                for p in pages:
                    buf = io.BytesIO()
                    p.save(buf, 'JPEG')
                    images.append(buf.getvalue())
            except Exception as e:
                try: os.remove(tmp)
                except: pass
                return jsonify({'error': f'Failed to render pages: {str(e)}. Install poppler for full page rendering.'}), 500
        else:
            try: os.remove(tmp)
            except: pass
            return jsonify({'error': 'No images embedded and pdf2image not available. Install pdf2image + poppler for page rendering.'}), 400

    # Package images into a zip
    zip_buf = io.BytesIO()
    with zipfile.ZipFile(zip_buf, 'w', zipfile.ZIP_DEFLATED) as zf:
        for i, data in enumerate(images):
            zf.writestr(f'page_{i+1}.jpg', data)

    zip_buf.seek(0)
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'pdf_images.zip')
    with open(out_path, 'wb') as f:
        f.write(zip_buf.getvalue())

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name, 'pages': len(images)})


# ─── PDF: TO WORD (basic text extraction) ─────────────────────────────────────

@app.route('/api/pdf/to-word', methods=['POST'])
def pdf_to_word():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    try:
        from docx import Document
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': 'python-docx not installed'}), 500

    doc = Document()
    try:
        reader = pypdf.PdfReader(tmp)
        for page in reader.pages:
            text = page.extract_text() or ''
            for line in text.splitlines():
                doc.add_paragraph(line)
            doc.add_page_break()

        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'converted.docx')
        doc.save(out_path)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500

    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})


# ─── PDF: OCR (basic, requires pytesseract and optional pdf2image/poppler) ─────

@app.route('/api/pdf/ocr', methods=['POST'])
def pdf_ocr():
    file = request.files.get('file')
    lang = request.form.get('lang', 'eng')
    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    try:
        import pytesseract
    except Exception:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': 'pytesseract not installed or tesseract binary missing'}), 500

    text_pages = []
    # Prefer pdf2image rendering if available
    if importlib.util.find_spec('pdf2image'):
        try:
            from pdf2image import convert_from_path
            pages = convert_from_path(tmp)
            for p in pages:
                text_pages.append(pytesseract.image_to_string(p, lang=lang))
        except Exception as e:
            try: os.remove(tmp)
            except: pass
            return jsonify({'error': 'Failed to render pages for OCR: ' + str(e)}), 500
    else:
        # Fallback: extract embedded images and OCR them
        try:
            pdf = pikepdf.open(tmp)
            imgs = []
            for p in pdf.pages:
                if '/Resources' in p:
                    resources = p['/Resources']
                    if '/XObject' in resources:
                        xobjects = resources['/XObject']
                        for name in xobjects:
                            xobj = xobjects[name]
                            try:
                                if xobj.get('/Subtype') == '/Image':
                                    data = xobj.read_bytes()
                                    imgs.append(Image.open(io.BytesIO(data)).convert('RGB'))
                            except Exception:
                                pass
            pdf.close()
            for im in imgs:
                text_pages.append(pytesseract.image_to_string(im, lang=lang))
        except Exception as e:
            try: os.remove(tmp)
            except: pass
            return jsonify({'error': 'No rendering library available for OCR and embedded images not found.'}), 400

    combined = '\n\n'.join(text_pages)
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'ocr.txt')
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(combined)

    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name, 'pages': len(text_pages)})


# ─── PDF: TO PPTX (basic slides per page with image + text) ───────────────────

@app.route('/api/pdf/to-pptx', methods=['POST'])
def pdf_to_pptx():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    prs = Presentation()
    try:
        # Use pdf2image to render pages if available, else try pdfplumber to extract images
        images = []
        if importlib.util.find_spec('pdf2image'):
            from pdf2image import convert_from_path
            pages = convert_from_path(tmp)
            for p in pages:
                buf = io.BytesIO(); p.save(buf, 'PNG'); images.append(buf.getvalue())
        else:
            with pdfplumber.open(tmp) as pdf:
                for page in pdf.pages:
                    im = page.to_image(resolution=150).original
                    buf = io.BytesIO(); im.save(buf, format='PNG'); images.append(buf.getvalue())

        for img_data in images:
            slide = prs.slides.add_slide(prs.slide_layouts[6])
            img_path = io.BytesIO(img_data)
            slide.shapes.add_picture(img_path, Inches(0), Inches(0), width=prs.slide_width)

        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'presentation.pptx')
        prs.save(out_path)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500

    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})


# ─── PDF: TO EXCEL (extract tables where possible) ──────────────────────────

@app.route('/api/pdf/to-excel', methods=['POST'])
def pdf_to_excel():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    wb = Workbook()
    try:
        with pdfplumber.open(tmp) as pdf:
            for p_idx, page in enumerate(pdf.pages, start=1):
                tables = page.extract_tables()
                if not tables:
                    # create a sheet with page text
                    ws = wb.create_sheet(title=f'Page_{p_idx}')
                    text = page.extract_text() or ''
                    for r, line in enumerate(text.splitlines(), start=1):
                        ws.cell(row=r, column=1, value=line)
                else:
                    for t_idx, table in enumerate(tables, start=1):
                        title = f'P{p_idx}_T{t_idx}'
                        ws = wb.create_sheet(title=title)
                        for r, row in enumerate(table, start=1):
                            for c, cell in enumerate(row, start=1):
                                ws.cell(row=r, column=c, value=cell)

        # Remove default sheet if empty
        if 'Sheet' in wb.sheetnames and wb['Sheet'].max_row == 1 and wb['Sheet'].max_column == 1 and not wb['Sheet'].cell(1,1).value:
            std = wb['Sheet']; wb.remove(std)

        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'tables.xlsx')
        wb.save(out_path)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500

    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})


# ─── PDF: SUMMARIZER (local, naive using text extraction) ────────────────────

@app.route('/api/pdf/summarize', methods=['POST'])
def pdf_summarize():
    file = request.files.get('file')
    max_sentences = int(request.form.get('max_sentences', 5))
    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    try:
        text = ''
        with pdfplumber.open(tmp) as pdf:
            for page in pdf.pages:
                text += '\n' + (page.extract_text() or '')

        # Very simple summarizer: sentence scoring by word frequency
        import re
        sentences = re.split(r'(?<=[.!?])\s+', text)
        if not sentences:
            return jsonify({'error': 'No extractable text'}), 400
        words = re.findall(r"\w+", text.lower())
        freq = {}
        for w in words:
            freq[w] = freq.get(w, 0) + 1
        scores = []
        for s in sentences:
            s_words = re.findall(r"\w+", s.lower())
            if not s_words: continue
            score = sum(freq.get(w,0) for w in s_words) / len(s_words)
            scores.append((score, s))
        scores.sort(reverse=True)
        summary = ' '.join([s for _, s in scores[:max_sentences]])
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'summary.txt')
        with open(out_path, 'w', encoding='utf-8') as f:
            f.write(summary)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500

    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name, 'summary': summary})

# ─── PDF: WORD/PPTX/EXCEL TO PDF via LibreOffice ─────────────────────────────

@app.route('/api/pdf/word-to-pdf', methods=['POST'])
def word_to_pdf():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}{os.path.splitext(file.filename)[1]}")
    file.save(tmp)
    try:
        out_path = libreoffice_convert(tmp, OUTPUT_FOLDER, 'pdf')
        out_name = os.path.basename(out_path)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

@app.route('/api/pdf/pptx-to-pdf', methods=['POST'])
def pptx_to_pdf():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}{os.path.splitext(file.filename)[1]}")
    file.save(tmp)
    try:
        out_path = libreoffice_convert(tmp, OUTPUT_FOLDER, 'pdf')
        out_name = os.path.basename(out_path)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

@app.route('/api/pdf/excel-to-pdf', methods=['POST'])
def excel_to_pdf():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}{os.path.splitext(file.filename)[1]}")
    file.save(tmp)
    try:
        out_path = libreoffice_convert(tmp, OUTPUT_FOLDER, 'pdf')
        out_name = os.path.basename(out_path)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: HTML TO PDF ───────────────────────────────────────────────────────

@app.route('/api/pdf/html-to-pdf', methods=['POST'])
def html_to_pdf():
    html_file = request.files.get('file')
    html_text = request.form.get('html', '')
    if not html_file and not html_text:
        return jsonify({'error': 'No HTML content provided'}), 400
    if html_file:
        html_text = html_file.read().decode('utf-8', errors='ignore')
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'html_output.pdf')
    try:
        from xhtml2pdf import pisa
        with open(out_path, 'wb') as f:
            pisa_status = pisa.CreatePDF(html_text, dest=f)
        if pisa_status.err:
            raise RuntimeError('HTML to PDF conversion failed')
    except Exception as e:
        try: os.remove(out_path)
        except: pass
        return jsonify({'error': str(e)}), 500
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: SCAN TO PDF (image capture import) ─────────────────────────────────

@app.route('/api/pdf/scan-to-pdf', methods=['POST'])
def scan_to_pdf():
    images = request.files.getlist('files')
    if not images:
        return jsonify({'error': 'No image files provided'}), 400
    img_paths = []
    for f in images:
        tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}{os.path.splitext(f.filename)[1]}")
        f.save(tmp)
        img_paths.append(tmp)
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'scan.pdf')
    try:
        paths = []
        for tmp in img_paths:
            img = Image.open(tmp)
            if img.mode in ('RGBA', 'P'):
                img = img.convert('RGB')
            tmp_jpg = tmp.rsplit('.', 1)[0] + '_scan.jpg'
            img.save(tmp_jpg, 'JPEG', quality=95)
            paths.append(tmp_jpg)
        with open(out_path, 'wb') as f:
            f.write(img2pdf.convert(paths))
    except Exception as e:
        try: os.remove(out_path)
        except: pass
        return jsonify({'error': str(e)}), 500
    finally:
        for tmp in img_paths:
            try: os.remove(tmp)
            except: pass
        for p in paths:
            try: os.remove(p)
            except: pass
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: TO PDF/A ──────────────────────────────────────────────────────────

@app.route('/api/pdf/to-pdfa', methods=['POST'])
def pdf_to_pdfa():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'pdfa.pdf')
    try:
        pdf = pikepdf.open(tmp)
        try:
            pdf.save(out_path, compliance=pikepdf.Compliance.PDF_A1B)
        except AttributeError:
            pdf.save(out_path)
        pdf.close()
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: REPAIR ───────────────────────────────────────────────────────────

@app.route('/api/pdf/repair', methods=['POST'])
def repair_pdf():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    try:
        reader = pypdf.PdfReader(tmp)
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            writer.add_page(page)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'repaired.pdf')
        with open(out_path, 'wb') as f:
            writer.write(f)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: COMPARE ──────────────────────────────────────────────────────────

@app.route('/api/pdf/compare', methods=['POST'])
def compare_pdf():
    file1 = request.files.get('file1')
    file2 = request.files.get('file2')
    if not file1 or not file2:
        return jsonify({'error': 'Two PDF files are required'}), 400
    tmp1 = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}_1.pdf")
    tmp2 = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}_2.pdf")
    file1.save(tmp1); file2.save(tmp2)
    try:
        text1 = extract_pdf_text(tmp1).splitlines()
        text2 = extract_pdf_text(tmp2).splitlines()
        import difflib
        diff = list(difflib.unified_diff(text1, text2, fromfile='file1', tofile='file2', lineterm=''))
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'pdf_compare.txt')
        with open(out_path, 'w', encoding='utf-8') as f:
            f.write('\n'.join(diff))
        summary = {
            'file1_lines': len(text1),
            'file2_lines': len(text2),
            'diff_lines': len(diff),
            'file': out_name
        }
    except Exception as e:
        try: os.remove(tmp1); os.remove(tmp2)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp1); os.remove(tmp2)
    except: pass
    return jsonify({'success': True, **summary})

# ─── PDF: REDACT ───────────────────────────────────────────────────────────

@app.route('/api/pdf/redact', methods=['POST'])
def redact_pdf():
    file = request.files.get('file')
    redactions = request.form.get('redactions', '[]')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    try:
        redactions = json.loads(redactions)
    except Exception:
        return jsonify({'error': 'Invalid redactions JSON'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    try:
        reader = pypdf.PdfReader(tmp)
        writer = pypdf.PdfWriter()
        for i, page in enumerate(reader.pages, start=1):
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(float(page.mediabox.width), float(page.mediabox.height)))
            for item in redactions:
                if item.get('page') != i:
                    continue
                rect = item.get('rect')
                if not rect or len(rect) != 4:
                    continue
                x1, y1, x2, y2 = rect
                c.setFillColorRGB(0, 0, 0)
                c.rect(x1, y1, x2-x1, y2-y1, fill=1, stroke=0)
            c.save()
            packet.seek(0)
            overlay = pypdf.PdfReader(packet)
            page.merge_page(overlay.pages[0])
            writer.add_page(page)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'redacted.pdf')
        with open(out_path, 'wb') as f:
            writer.write(f)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: FORMS ───────────────────────────────────────────────────────────

@app.route('/api/pdf/forms', methods=['POST'])
def extract_pdf_forms():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    try:
        reader = pypdf.PdfReader(tmp)
        fields = reader.get_fields() or {}
        data = {k: v.get('/V') if isinstance(v, dict) else v for k, v in fields.items()}
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'fields': data})

@app.route('/api/pdf/fill-form', methods=['POST'])
def fill_pdf_form():
    file = request.files.get('file')
    values = request.form.get('values', '{}')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    try:
        values = json.loads(values)
    except Exception:
        return jsonify({'error': 'Invalid JSON for values'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    try:
        reader = pypdf.PdfReader(tmp)
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            writer.add_page(page)
        for page in writer.pages:
            writer.update_page_form_field_values(page, values)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'filled_form.pdf')
        with open(out_path, 'wb') as f:
            writer.write(f)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: TRANSLATE ─────────────────────────────────────────────────────────

@app.route('/api/pdf/translate', methods=['POST'])
def translate_pdf():
    file = request.files.get('file')
    target = request.form.get('target', 'en')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    try:
        text = extract_pdf_text(tmp)
        try:
            from deep_translator import GoogleTranslator
            translated = GoogleTranslator(source='auto', target=target).translate(text)
        except ImportError:
            raise RuntimeError('deep-translator not installed. Install deep-translator to enable translation.')
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'translated.txt')
        with open(out_path, 'w', encoding='utf-8') as f:
            f.write(translated)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name, 'target': target})

# ─── PDF: SIGN (visual stamp) ───────────────────────────────────────────────-

@app.route('/api/pdf/sign', methods=['POST'])
def sign_pdf():
    file = request.files.get('file')
    signature_text = request.form.get('signature_text', 'Signed')
    image_file = request.files.get('signature_image')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    try:
        reader = pypdf.PdfReader(tmp)
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(float(page.mediabox.width), float(page.mediabox.height)))
            if image_file:
                img = Image.open(image_file)
                img_buf = io.BytesIO(); img.save(img_buf, format='PNG'); img_buf.seek(0)
                c.drawImage(ImageReader(img_buf), float(page.mediabox.width) - 180, 30, width=160, preserveAspectRatio=True, mask='auto')
            else:
                c.setFont('Helvetica-Bold', 18)
                c.setFillColorRGB(0.1, 0.1, 0.1)
                c.drawString(40, 40, signature_text)
            c.save()
            packet.seek(0)
            overlay = pypdf.PdfReader(packet)
            page.merge_page(overlay.pages[0])
            writer.add_page(page)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'signed.pdf')
        with open(out_path, 'wb') as f:
            writer.write(f)
    except Exception as e:
        try: os.remove(tmp)
        except: pass
        return jsonify({'error': str(e)}), 500
    try: os.remove(tmp)
    except: pass
    return jsonify({'success': True, 'file': out_name})

# ─── PDF: ADD PAGE NUMBERS ────────────────────────────────────────────────────

@app.route('/api/pdf/page-numbers', methods=['POST'])
def pdf_page_numbers():
    file = request.files.get('file')
    position = request.form.get('position', 'bottom-center')
    start_num = int(request.form.get('start', 1))

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    reader = pypdf.PdfReader(tmp)
    writer = pypdf.PdfWriter()

    for i, page in enumerate(reader.pages):
        pw = float(page.mediabox.width)
        ph = float(page.mediabox.height)

        packet = io.BytesIO()
        c = canvas.Canvas(packet, pagesize=(pw, ph))
        c.setFont('Helvetica', 10)
        c.setFillColorRGB(0.3, 0.3, 0.3)

        num = str(i + start_num)
        pos_map = {
            'bottom-center': (pw/2, 20),
            'bottom-left': (30, 20),
            'bottom-right': (pw-30, 20),
            'top-center': (pw/2, ph-25),
            'top-left': (30, ph-25),
            'top-right': (pw-30, ph-25),
        }
        x, y = pos_map.get(position, (pw/2, 20))
        c.drawCentredString(x, y, num)
        c.save()
        packet.seek(0)

        overlay = pypdf.PdfReader(packet)
        page.merge_page(overlay.pages[0])
        writer.add_page(page)

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'numbered.pdf')
    with open(out_path, 'wb') as f:
        writer.write(f)

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name})

# ─── PDF: WATERMARK ───────────────────────────────────────────────────────────

@app.route('/api/pdf/watermark', methods=['POST'])
def pdf_watermark():
    file = request.files.get('file')
    text = request.form.get('text', 'CONFIDENTIAL')
    opacity = float(request.form.get('opacity', 0.3))
    color = request.form.get('color', 'gray')
    size = int(request.form.get('size', 48))
    angle = int(request.form.get('angle', 45))

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)
    reader = pypdf.PdfReader(tmp)
    writer = pypdf.PdfWriter()

    color_map = {'gray': (0.5,0.5,0.5), 'red': (0.8,0.1,0.1),
                 'blue': (0.1,0.1,0.8), 'green': (0.1,0.6,0.1)}
    r, g, b = color_map.get(color, (0.5,0.5,0.5))

    for page in reader.pages:
        pw = float(page.mediabox.width)
        ph = float(page.mediabox.height)

        packet = io.BytesIO()
        c = canvas.Canvas(packet, pagesize=(pw, ph))
        c.setFont('Helvetica-Bold', size)
        c.setFillColorRGB(r, g, b, alpha=opacity)
        c.saveState()
        c.translate(pw/2, ph/2)
        c.rotate(angle)
        c.drawCentredString(0, 0, text)
        c.restoreState()
        c.save()
        packet.seek(0)

        overlay = pypdf.PdfReader(packet)
        page.merge_page(overlay.pages[0])
        writer.add_page(page)

    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'watermarked.pdf')
    with open(out_path, 'wb') as f:
        writer.write(f)

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name})

# ─── PDF: PROTECT (ENCRYPT) ───────────────────────────────────────────────────

@app.route('/api/pdf/protect', methods=['POST'])
def pdf_protect():
    file = request.files.get('file')
    password = request.form.get('password', '')
    owner_password = request.form.get('owner_password', password)

    if not file or not password:
        return jsonify({'error': 'No file or password provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    try:
        pdf = pikepdf.open(tmp)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'protected.pdf')
        permissions = pikepdf.Permissions(
            accessibility=True, extract=False, modify_annotation=False,
            modify_assembly=False, modify_form=False, modify_other=False, print_highres=True,
            print_lowres=True
        )
        pdf.save(out_path, encryption=pikepdf.Encryption(
            owner=owner_password, user=password, R=6, allow=permissions
        ))
        pdf.close()
    except Exception as e:
        return jsonify({'error': str(e)}), 500

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name})

# ─── PDF: UNLOCK ──────────────────────────────────────────────────────────────

@app.route('/api/pdf/unlock', methods=['POST'])
def pdf_unlock():
    file = request.files.get('file')
    password = request.form.get('password', '')

    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    try:
        pdf = pikepdf.open(tmp, password=password)
        out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'unlocked.pdf')
        pdf.save(out_path)
        pdf.close()
    except pikepdf.PasswordError:
        return jsonify({'error': 'Wrong password'}), 403
    except Exception as e:
        return jsonify({'error': str(e)}), 500

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, 'file': out_name})

# ─── PDF: INFO ────────────────────────────────────────────────────────────────

@app.route('/api/pdf/info', methods=['POST'])
def pdf_info():
    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file provided'}), 400

    tmp = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4().hex}.pdf")
    file.save(tmp)

    try:
        reader = pypdf.PdfReader(tmp)
        info = reader.metadata or {}
        pages = len(reader.pages)
        size = os.path.getsize(tmp)
        encrypted = reader.is_encrypted

        page_sizes = []
        for i, p in enumerate(reader.pages[:5]):
            w = float(p.mediabox.width)
            h = float(p.mediabox.height)
            page_sizes.append({'page': i+1, 'width_pt': round(w,1), 'height_pt': round(h,1),
                                'width_mm': round(w*0.352778,1), 'height_mm': round(h*0.352778,1)})

        result = {
            'pages': pages, 'size_bytes': size, 'size_kb': round(size/1024,1),
            'encrypted': encrypted, 'page_sizes': page_sizes,
            'title': str(info.get('/Title', '')),
            'author': str(info.get('/Author', '')),
            'creator': str(info.get('/Creator', '')),
            'subject': str(info.get('/Subject', '')),
        }
    except Exception as e:
        result = {'error': str(e)}

    try: os.remove(tmp)
    except: pass

    return jsonify({'success': True, **result})

# ─── BATCH IMAGE RESIZE ───────────────────────────────────────────────────────

@app.route('/api/image/batch-resize', methods=['POST'])
def image_batch_resize():
    files = request.files.getlist('files')
    width = int(request.form.get('width', 0))
    height = int(request.form.get('height', 0))
    maintain_ratio = request.form.get('maintain_ratio', 'true') == 'true'

    if not files:
        return jsonify({'error': 'No files provided'}), 400

    zip_buf = io.BytesIO()
    results = []

    with zipfile.ZipFile(zip_buf, 'w', zipfile.ZIP_DEFLATED) as zf:
        for file in files:
            try:
                img = Image.open(file)
                orig_w, orig_h = img.size
                tw, th = width or orig_w, height or orig_h

                if maintain_ratio:
                    ratio = min(tw/orig_w, th/orig_h)
                    tw, th = int(orig_w*ratio), int(orig_h*ratio)

                resized = img.resize((tw, th), Image.LANCZOS)
                ext = os.path.splitext(file.filename)[1].lower() or '.png'
                fmt = 'JPEG' if ext in ('.jpg', '.jpeg') else 'PNG'
                if fmt == 'JPEG' and resized.mode in ('RGBA', 'P'):
                    resized = resized.convert('RGB')

                buf = io.BytesIO()
                resized.save(buf, fmt)
                fname = f"resized_{file.filename}"
                zf.writestr(fname, buf.getvalue())
                results.append({'file': file.filename, 'success': True, 'width': tw, 'height': th})
            except Exception as e:
                results.append({'file': file.filename, 'success': False, 'error': str(e)})

    zip_buf.seek(0)
    out_path, out_name = get_unique_path(OUTPUT_FOLDER, 'batch_resized.zip')
    with open(out_path, 'wb') as f:
        f.write(zip_buf.getvalue())

    return jsonify({'success': True, 'file': out_name, 'results': results})

# ─── DOWNLOAD ─────────────────────────────────────────────────────────────────

@app.route('/download/<filename>')
def download_file(filename):
    path = os.path.join(OUTPUT_FOLDER, filename)
    if not os.path.exists(path):
        return 'File not found', 404
    return send_file(path, as_attachment=True)

# ─── CLEANUP OLD FILES ────────────────────────────────────────────────────────

@app.route('/api/cleanup', methods=['POST'])
def cleanup():
    import time
    now = time.time()
    count = 0
    for folder in [UPLOAD_FOLDER, OUTPUT_FOLDER]:
        for f in os.listdir(folder):
            path = os.path.join(folder, f)
            if os.path.getmtime(path) < now - 3600:  # 1 hour old
                try:
                    os.remove(path)
                    count += 1
                except:
                    pass
    return jsonify({'deleted': count})

if __name__ == '__main__':
    print("\n🚀 DocTools is running at http://localhost:5000\n")
    app.run(debug=True, port=5000, host='0.0.0.0')
