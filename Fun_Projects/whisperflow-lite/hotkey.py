import threading
import keyboard
from core.audio import record
from core.whisper_engine import transcribe
from core.history import save

def run_whisper():
    audio = record()
    text = transcribe(audio)
    if text.strip():
        print("🗣", text)
        save(text)

def activate():
    threading.Thread(target=run_whisper, daemon=True).start()

def start():
    keyboard.add_hotkey("ctrl+space", activate)
