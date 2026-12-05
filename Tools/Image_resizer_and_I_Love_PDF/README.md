# DocTools

A local Python/Flask-based document and image toolkit for offline PDF and image workflows.

## Current capabilities
- Image resize, compress, convert, crop, rotate
- Batch image resize
- Image → PDF conversion
- PDF merge, split, compress, rotate, extract pages
- PDF watermark, page numbering, protect, unlock, info
- Basic front-end UI in `index.html`

## Setup

Windows:
```bat
run.bat
```

macOS / Linux:
```bash
run.sh
```

Or manually:
```bash
python -m pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000` in your browser.

## Project structure
- `app.py` — Flask backend
- `index.html` — frontend UI and client-side logic
- `static/uploads/` — temporary uploads
- `static/output/` — generated output files
- `requirements.txt` — Python dependencies
- `.gitignore` — excluded files for git

## Next steps
This repository is being prepared for a larger PDF workflow expansion.
See `FEATURES.md` for the full target feature list and implementation roadmap.
