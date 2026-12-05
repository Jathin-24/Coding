# 🎙️ WhisperFlow - Free Voice Dictation for Windows

Ultra-lightweight, system-wide voice-to-text utility that works in **any** application.

## ✨ Features

- ✅ **System-Wide Hotkey** - Works in Word, Chrome, Notepad, anywhere
- ✅ **Fully Offline** - No internet, no API costs
- ✅ **Low Resource Usage** - ~50MB RAM idle, ~500MB during transcription
- ✅ **History Tracking** - SQLite database of all transcriptions
- ✅ **Auto-Start** - Runs on Windows startup (optional)
- ✅ **System Tray** - Minimizes to tray, always available
- ✅ **Free & Open Source** - 100% free, no subscriptions

## 🚀 Quick Start

### Option A: Python Script (Easiest)
1. Double-click `install.bat`
2. Follow on-screen instructions
3. Press `Ctrl+Shift+Space` to dictate!

### Option B: Standalone .exe (No Python Needed)
1. Run `python build_exe.py`
2. Copy `dist/WhisperFlow.exe` anywhere
3. Double-click to run!

## 📖 Full Setup

### Step 1: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 2: Download Whisper.cpp
- Download from: https://github.com/ggerganov/whisper.cpp/releases
- Get the Windows executable (`main.exe`)

### Step 3: Download Model
- Get from: https://huggingface.co/ggerganov/whisper.cpp
- Recommended: `ggml-base.bin` (~142MB)
- Save to: `C:\Users\YourName\.whisperflow\`

### Step 4: Configure
- Open WhisperFlow
- Click Settings
- Set whisper.cpp path
- Select model
- Save!

## 🎯 Usage

1. **Press and HOLD** `Ctrl+Shift+Space` (or your custom hotkey)
2. **Speak** your text
3. **Release** the hotkey
4. Text appears at your cursor! 🎉

## ⚙️ Configuration

- **Hotkey**: Change in Settings (default: Ctrl+Shift+Space)
- **Models**: tiny (fast), base (balanced), small (accurate)
- **Auto-Start**: Enable in Settings for startup
- **History**: View/clear in History tab

## 📊 System Requirements

- **OS**: Windows 10/11
- **RAM**: 2GB minimum (4GB recommended)
- **Storage**: 200MB for app + models
- **Python**: 3.8+ (for script version)

## 🔧 Troubleshooting

**Hotkey not working?**
- Check Settings, try different combination
- Run as Administrator

**No audio recorded?**
- Check microphone permissions
- Test in Settings

**Model not found?**
- Verify file location: `%USERPROFILE%\.whisperflow\`
- Check filename matches config

**High CPU usage?**
- Use smaller model (tiny instead of base)
- Close other audio apps

## 📂 File Locations

- **Config**: `C:\Users\YourName\.whisperflow\config.json`
- **History**: `C:\Users\YourName\.whisperflow\history.db`
- **Logs**: `C:\Users\YourName\.whisperflow\logs\`

## 🆘 Support

- GitHub Issues: [Your GitHub URL]
- Email: [Your Email]

## 📜 License

MIT License - Free for personal and commercial use

---

Made with ❤️ for seamless voice dictation