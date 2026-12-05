"""
Build script to create standalone WhisperFlow.exe
Run: python build_exe.py
"""
import PyInstaller.__main__
import os

PyInstaller.__main__.run([
    'whisperflow.py',
    '--onefile',
    '--windowed',
    '--name=WhisperFlow',
    '--icon=icon.ico',  # Optional: add your icon
    '--add-data=README.md;.',
    '--hidden-import=pystray',
    '--hidden-import=PIL',
    '--hidden-import=sounddevice',
    '--hidden-import=pynput',
    '--clean',
    '--noconfirm'
])

print("\n✅ Build complete! Find WhisperFlow.exe in the 'dist' folder")
print("📦 You can now copy WhisperFlow.exe anywhere and run it!")