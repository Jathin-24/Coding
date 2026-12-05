#!/bin/bash
# DocTools - Setup & Run Script

echo ""
echo "╔══════════════════════════════════════╗"
echo "║       DocTools - Local Setup         ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.9+ from https://python.org"
    exit 1
fi

echo "✅ Python found: $(python3 --version)"

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate
source venv/bin/activate || source venv/Scripts/activate 2>/dev/null

# Install dependencies
echo "📥 Installing dependencies..."
pip install -r requirements.txt --quiet

# Create folders
mkdir -p static/uploads static/output

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 Starting DocTools at http://localhost:5000"
echo "   Press Ctrl+C to stop"
echo ""
python3 app.py
