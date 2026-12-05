# DocTools Feature Roadmap

## Implemented today
- Image resize, compress, convert, crop, rotate
- Batch image resize
- Image → PDF conversion
- PDF merge, split, compress, rotate, extract pages
- PDF watermark, page numbering, protect, unlock, info
- PDF organize (reorder pages and create a new PDF)
- Local Python/Flask application

## Requested feature list
- Organize PDF
- Optimize PDF
- Convert PDF
- Edit PDF
- PDF Security
- PDF Intelligence
- Merge PDF
- Split PDF
- Compress PDF
- PDF to Word
- PDF to PowerPoint
- PDF to Excel
- Word to PDF
- PowerPoint to PDF
- Excel to PDF
- Edit PDF
- PDF to JPG
- JPG to PDF
- Sign PDF
- Watermark
- Rotate PDF
- HTML to PDF
- Unlock PDF
- Protect PDF
- Organize PDF
- PDF to PDF/A
- Repair PDF
- Page numbers
- Scan to PDF
- OCR PDF
- Compare PDF
- Redact PDF
- Crop PDF
- PDF Forms
- AI Summarizer
- Translate PDF

## Free/open-source approach
Where possible, this tool will use free Python libraries and open-source tooling:
- `pikepdf` / `pypdf` for PDF manipulation
- `Pillow` for image processing
- `img2pdf` for image → PDF conversion
- `reportlab` for page overlays, watermarks, page numbers
- `pytesseract` / `Tesseract OCR` for OCR support
- `pdfplumber` / `tabula-py` for PDF to table extraction
- `python-docx`, `python-pptx`, and `openpyxl` for document conversions
- `WeasyPrint` or `pdfkit` for HTML → PDF
- AI summarization / translation via OpenRouter-compatible model APIs

## Recommended next-phase implementation plan
1. Initialize git repository and baseline commit
2. Add modular backend structure and feature controllers
3. Implement advanced PDF conversions one by one
4. Add AI-powered operations behind an API key config
5. Build UI panels incrementally, starting with core PDF workflows
6. Add tests and validation for each new route

## Notes
Some features such as `PDF to Word`, `PDF to PowerPoint`, `PDF to Excel`, `PDF/A conversion`, `digital signing`, `OCR`, and `compare PDF` require careful library selection and may rely on external free tools or binaries.
