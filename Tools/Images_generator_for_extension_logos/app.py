import os
import io
import json
import zipfile
from flask import Flask, render_template, request, send_file, redirect, url_for, flash
from werkzeug.utils import secure_filename

# Import processing function from generate.py (assumed in same directory)
from generate import process_image

app = Flask(__name__)
app.secret_key = 'supersecretkey'  # needed for flash messages

# Configuration
UPLOAD_FOLDER = os.path.abspath('uploads')
RESULTS_FOLDER = os.path.abspath('results')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['RESULTS_FOLDER'] = RESULTS_FOLDER

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(RESULTS_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/', methods=['GET', 'POST'])
def index():
    if request.method == 'POST':
        # Validate file
        if 'image' not in request.files:
            flash('No image part', 'error')
            return redirect(request.url)
        file = request.files['image']
        if file.filename == '':
            flash('No selected file', 'error')
            return redirect(request.url)
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            input_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(input_path)
            # Gather options
            sizes = request.form.get('sizes', '16,32,48,128')
            padding = int(request.form.get('padding', 0))
            round_pct = int(request.form.get('round', 0))
            background = request.form.get('background', 'transparent')
            fmt = request.form.get('format', 'png')
            # Prepare output dir per request
            output_dir = os.path.join(app.config['RESULTS_FOLDER'], os.path.splitext(filename)[0])
            # Run processing (reusing CLI function without CLI args)
            try:
                process_image(
                    input_path=input_path,
                    output_dir=output_dir,
                    sizes=[int(s) for s in sizes.split(',') if s.strip()],
                    padding_pct=padding,
                    round_pct=round_pct,
                    background_color=background,
                    output_format=fmt
                )
            except Exception as e:
                flash(f'Processing error: {e}', 'error')
                return redirect(request.url)
            # Create zip of results
            zip_buffer = io.BytesIO()
            with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zipf:
                for root, _, files in os.walk(output_dir):
                    for f in files:
                        file_path = os.path.join(root, f)
                        arcname = os.path.relpath(file_path, output_dir)
                        zipf.write(file_path, arcname)
            zip_buffer.seek(0)
            zip_name = f"{os.path.splitext(filename)[0]}_icons.zip"
            return send_file(zip_buffer, mimetype='application/zip', as_attachment=True, download_name=zip_name)
        else:
            flash('File type not allowed', 'error')
            return redirect(request.url)
    return render_template('index.html')

if __name__ == '__main__':
    # Run on localhost:5000
    app.run(host='127.0.0.1', port=5000, debug=False)
