import tkinter as tk
import threading
import time
import os
import json
import sqlite3
import subprocess
import re
from pathlib import Path
from datetime import datetime
import sounddevice as sd
import numpy as np
import wave
from pynput import keyboard
from pynput.keyboard import Controller

# "Stitch" Minimal Theme
COLORS = {
    "bg": "#121212",
    "accent": "#00D2FF",
    "recording": "#FF3B30",
    "thinking": "#A259FF",
    "disabled": "#333333",
    "text": "#FFFFFF",
    "text_dim": "#888888",
    "border": "#2E2E2E"
}

class WhisperFlowPro:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("WhisperFlow Pro")
        
        self.root.overrideredirect(True)
        self.root.attributes("-topmost", True)
        self.root.attributes("-alpha", 0.95)
        self.root.configure(bg=COLORS["bg"])
        
        self.window_width = 420
        self.window_height = 40
        
        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        self.root.geometry(f"{self.window_width}x{self.window_height}+{(sw - self.window_width)//2}+{sh - 80}")
        
        # Paths
        self.app_dir = Path.home() / ".whisperflow_pro"
        self.app_dir.mkdir(exist_ok=True)
        self.db_path = self.app_dir / "history.db"
        self.whisper_root = Path(r"c:\Users\user\Downloads\whisper.cpp-master")
        self.whisper_exe = self.whisper_root / "Release" / "whisper-cli.exe"
        self.model_path = self.whisper_root / "ggml-base.en.bin"
        
        # State
        self.is_recording = False
        self.is_enabled = True
        self.audio_buffer = []
        self.kb = Controller()
        
        self.init_db()
        self.setup_ui()
        
        # Global Hotkeys
        self.listener = keyboard.GlobalHotKeys({'<ctrl>+<alt>+w': self.toggle_system})
        self.listener.start()
        self.caps_listener = keyboard.Listener(on_press=self.on_press, on_release=self.on_release)
        self.caps_listener.start()

    def init_db(self):
        conn = sqlite3.connect(self.db_path)
        conn.execute("CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY, timestamp TEXT, text TEXT, duration REAL)")
        conn.close()
        
    def setup_ui(self):
        self.capsule = tk.Frame(self.root, bg=COLORS["bg"], highlightthickness=1, highlightbackground=COLORS["border"])
        self.capsule.pack(fill=tk.BOTH, expand=True)
        
        self.indicator = tk.Label(self.capsule, text="●", fg=COLORS["accent"], bg=COLORS["bg"], font=("Arial", 11))
        self.indicator.pack(side=tk.LEFT, padx=(15, 5))
        
        self.status_label = tk.Label(self.capsule, text="READY", fg=COLORS["text"], bg=COLORS["bg"], font=("Segoe UI", 8, "bold"))
        self.status_label.pack(side=tk.LEFT, padx=5)
        
        self.hotkey_frame = tk.Frame(self.capsule, bg=COLORS["bg"])
        self.hotkey_frame.pack(side=tk.RIGHT, padx=10)
        
        tk.Label(self.hotkey_frame, text="Hold [CAPS]", fg=COLORS["accent"], bg=COLORS["bg"], font=("Segoe UI", 7, "bold")).pack(side=tk.LEFT, padx=4)
        tk.Label(self.hotkey_frame, text="│", fg=COLORS["border"], bg=COLORS["bg"], font=("Segoe UI", 7)).pack(side=tk.LEFT)
        tk.Label(self.hotkey_frame, text="Pause [Ctrl+Alt+W]", fg=COLORS["text_dim"], bg=COLORS["bg"], font=("Segoe UI", 7)).pack(side=tk.LEFT, padx=4)

    def toggle_system(self):
        self.is_enabled = not self.is_enabled
        if self.is_enabled:
            self.indicator.configure(fg=COLORS["accent"])
            self.status_label.configure(text="READY", fg=COLORS["text"])
            self.root.attributes("-alpha", 0.95)
        else:
            self.indicator.configure(fg=COLORS["disabled"])
            self.status_label.configure(text="PAUSED", fg=COLORS["text_dim"])
            self.root.attributes("-alpha", 0.5)

    def on_press(self, key):
        if not self.is_enabled: return
        if key == keyboard.Key.caps_lock:
            if not self.is_recording:
                self.start_recording()

    def on_release(self, key):
        if key == keyboard.Key.caps_lock:
            if self.is_recording:
                self.stop_recording()

    def start_recording(self):
        self.is_recording = True
        self.audio_buffer = []
        self.stream = sd.InputStream(samplerate=16000, channels=1, callback=self.audio_callback)
        self.stream.start()
        self.indicator.configure(fg=COLORS["recording"])
        self.status_label.configure(text="LISTENING...", fg=COLORS["recording"])
        self.root.attributes("-alpha", 1.0)

    def stop_recording(self):
        self.is_recording = False
        self.stream.stop()
        self.stream.close()
        self.indicator.configure(fg=COLORS["thinking"])
        self.status_label.configure(text="PROCESSING...", fg=COLORS["thinking"])
        threading.Thread(target=self.process_audio, daemon=True).start()

    def audio_callback(self, indata, frames, time, status):
        if self.is_recording:
            self.audio_buffer.append(indata.copy())

    def process_audio(self):
        if not self.audio_buffer: return
        try:
            audio = np.concatenate(self.audio_buffer)
            temp_wav = self.app_dir / "temp.wav"
            wf = wave.open(str(temp_wav), 'wb')
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(16000)
            wf.writeframes((audio * 32767).astype(np.int16).tobytes())
            wf.close()
            
            # Whisper.cpp — fast and accurate
            cmd = [str(self.whisper_exe), "-m", str(self.model_path), "-f", str(temp_wav), "-nt"]
            result = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8')
            raw_text = result.stdout.strip()
            
            if not raw_text or raw_text == "[BLANK_AUDIO]":
                self.reset_ui()
                return
            
            # Fast NLP cleanup (no AI model, instant)
            clean_text = self.smart_clean(raw_text)
            
            if clean_text:
                self.kb.type(clean_text + " ")
                conn = sqlite3.connect(self.db_path)
                conn.execute("INSERT INTO history (timestamp, text, duration) VALUES (?, ?, ?)",
                            (datetime.now().isoformat(), clean_text, len(audio)/16000))
                conn.commit()
                conn.close()
            
            self.reset_ui()
        except Exception as e:
            print(f"Error: {e}")
            self.reset_ui()

    def smart_clean(self, text):
        """Fast, instant NLP cleanup — no AI model needed"""
        # Remove filler words
        text = re.sub(r'\b(uhm|uh|um|ah|er|hmm|hmmm|like)\b', '', text, flags=re.IGNORECASE)
        # Remove repeated words ("the the" -> "the")
        text = re.sub(r'\b(\w+)\s+\1\b', r'\1', text, flags=re.IGNORECASE)
        # Voice commands to punctuation
        replacements = {
            "comma": ",", "period": ".", "full stop": ".", "question mark": "?",
            "exclamation mark": "!", "exclamation point": "!", "new line": "\n",
            "next line": "\n", "new paragraph": "\n\n", "colon": ":", "semicolon": ";",
            "open quote": '"', "close quote": '"', "open bracket": "(", "close bracket": ")",
            "hyphen": "-", "dash": " — ", "apostrophe": "'",
        }
        for cmd, punc in replacements.items():
            text = re.sub(rf'\b{cmd}\b', punc, text, flags=re.IGNORECASE)
        # Capitalize first letter of each sentence
        sentences = re.split(r'([.!?]\s*)', text)
        result = ""
        for i, part in enumerate(sentences):
            if i == 0 or (i > 0 and re.match(r'[.!?]\s*', sentences[i-1])):
                part = part.lstrip()
                if part:
                    part = part[0].upper() + part[1:]
            result += part
        # Clean extra spaces
        result = re.sub(r' +', ' ', result).strip()
        # Remove space before punctuation
        result = re.sub(r' ([,.\?!:;])', r'\1', result)
        return result

    def reset_ui(self):
        self.indicator.configure(fg=COLORS["accent"])
        self.status_label.configure(text="READY", fg=COLORS["text"])
        self.root.attributes("-alpha", 0.95)

    def run(self):
        self.root.mainloop()

if __name__ == "__main__":
    app = WhisperFlowPro()
    app.run()
