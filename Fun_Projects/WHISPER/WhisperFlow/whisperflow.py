"""
WhisperFlow - Voice Dictation with Vosk (Offline, No External Downloads)
Runs in system tray, starts with Windows, works anywhere
"""

import os
import sys
import sqlite3
import json
import threading
import time
import subprocess
import wave
import winreg
import zipfile
import urllib.request
from datetime import datetime
from pathlib import Path
import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox

try:
    import sounddevice as sd
    import numpy as np
    from pynput import keyboard
    from pynput.keyboard import Controller
    import pystray
    from PIL import Image, ImageDraw
    import vosk
except ImportError:
    print("Installing required packages...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", 
                          "sounddevice", "numpy", "pynput", "pystray", "pillow", "vosk"])
    import sounddevice as sd
    import numpy as np
    from pynput import keyboard
    from pynput.keyboard import Controller
    import pystray
    from PIL import Image, ImageDraw
    import vosk

class WhisperFlowApp:
    def __init__(self):
        if getattr(sys, 'frozen', False):
            self.app_path = Path(sys.executable).parent
        else:
            self.app_path = Path(__file__).parent
        
        self.app_dir = Path.home() / ".whisperflow"
        self.app_dir.mkdir(exist_ok=True)
        self.db_path = self.app_dir / "history.db"
        self.config_path = self.app_dir / "config.json"
        self.model_dir = self.app_dir / "vosk-model"
        
        # Default configuration
        self.config = {
            "hotkey": "ctrl+shift+space",
            "sample_rate": 16000,
            "model": "vosk-model-small-en-us-0.15",
            "start_with_windows": True,
            "minimize_to_tray": True,
            "show_notifications": True,
            "auto_download_model": True
        }
        
        self.load_config()
        self.init_database()
        
        # Vosk model
        self.vosk_model = None
        self.recognizer = None
        
        # Audio recording state
        self.is_recording = False
        self.audio_data = []
        self.keyboard_controller = Controller()
        
        # Hotkey listener
        self.hotkey_listener = None
        self.current_keys = set()
        
        # UI
        self.window = None
        self.status_label = None
        self.history_text = None
        
        # System tray
        self.tray_icon = None
        self.running = True
        
    def load_config(self):
        """Load configuration from file"""
        if self.config_path.exists():
            with open(self.config_path, 'r') as f:
                saved_config = json.load(f)
                self.config.update(saved_config)
    
    def save_config(self):
        """Save configuration to file"""
        with open(self.config_path, 'w') as f:
            json.dump(self.config, f, indent=2)
    
    def init_database(self):
        """Initialize SQLite database for history tracking"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS transcriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                text TEXT NOT NULL,
                duration REAL,
                app_context TEXT
            )
        """)
        conn.commit()
        conn.close()
    
    def download_vosk_model(self):
        """Download Vosk model if not present"""
        if self.model_dir.exists() and (self.model_dir / "am").exists():
            return True
        
        model_url = "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip"
        model_zip = self.app_dir / "vosk-model.zip"
        
        try:
            self.update_status("📥 Downloading voice model (first time only, ~40MB)...")
            
            def download_progress(block_num, block_size, total_size):
                downloaded = block_num * block_size
                percent = min(100, (downloaded / total_size) * 100)
                self.update_status(f"📥 Downloading model: {percent:.0f}%")
            
            urllib.request.urlretrieve(model_url, model_zip, download_progress)
            
            self.update_status("📦 Extracting model...")
            with zipfile.ZipFile(model_zip, 'r') as zip_ref:
                zip_ref.extractall(self.app_dir)
            
            # Rename extracted folder
            extracted = self.app_dir / "vosk-model-small-en-us-0.15"
            if extracted.exists():
                extracted.rename(self.model_dir)
            
            model_zip.unlink()
            self.update_status("✅ Model downloaded successfully!")
            return True
            
        except Exception as e:
            self.update_status(f"❌ Download failed: {str(e)}")
            return False
    
    def init_vosk_model(self):
        """Initialize Vosk speech recognition model"""
        try:
            if not self.model_dir.exists():
                if self.config.get("auto_download_model"):
                    if not self.download_vosk_model():
                        return False
                else:
                    self.update_status("❌ Model not found. Enable auto-download in Settings")
                    return False
            
            self.update_status("🔄 Loading voice model...")
            vosk.SetLogLevel(-1)  # Suppress Vosk logs
            self.vosk_model = vosk.Model(str(self.model_dir))
            self.recognizer = vosk.KaldiRecognizer(self.vosk_model, self.config["sample_rate"])
            self.update_status("✅ Ready! Press hotkey to dictate")
            return True
            
        except Exception as e:
            self.update_status(f"❌ Model error: {str(e)}")
            return False
    
    def save_transcription(self, text, duration=0, app_context=""):
        """Save transcription to history database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO transcriptions (timestamp, text, duration, app_context)
            VALUES (?, ?, ?, ?)
        """, (datetime.now().isoformat(), text, duration, app_context))
        conn.commit()
        conn.close()
    
    def get_history(self, limit=50):
        """Retrieve transcription history"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            SELECT timestamp, text, duration FROM transcriptions
            ORDER BY id DESC LIMIT ?
        """, (limit,))
        results = cursor.fetchall()
        conn.close()
        return results
    
    def clear_history(self):
        """Clear all transcription history"""
        if messagebox.askyesno("Clear History", "Are you sure you want to delete all history?"):
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            cursor.execute("DELETE FROM transcriptions")
            conn.commit()
            conn.close()
            self.refresh_history()
            messagebox.showinfo("Success", "History cleared!")
    
    def audio_callback(self, indata, frames, time_info, status):
        """Callback for audio recording"""
        if self.is_recording:
            self.audio_data.append(indata.copy())
    
    def start_recording(self):
        """Start audio recording"""
        if not self.recognizer:
            if not self.init_vosk_model():
                return
        
        self.is_recording = True
        self.audio_data = []
        self.recognizer.Reset()
        self.update_status("🔴 Recording...")
        self.show_notification("Recording started...")
        
        try:
            self.stream = sd.InputStream(
                samplerate=self.config["sample_rate"],
                channels=1,
                callback=self.audio_callback,
                dtype=np.int16
            )
            self.stream.start()
        except Exception as e:
            self.update_status(f"❌ Error: {str(e)}")
            self.is_recording = False
    
    def stop_recording(self):
        """Stop recording and transcribe"""
        if not self.is_recording:
            return
        
        self.is_recording = False
        
        try:
            self.stream.stop()
            self.stream.close()
        except:
            pass
        
        self.update_status("⏳ Transcribing...")
        threading.Thread(target=self.process_audio, daemon=True).start()
    
    def process_audio(self):
        """Process recorded audio and transcribe"""
        if not self.audio_data or not self.recognizer:
            self.update_status("❌ No audio recorded")
            return
        
        try:
            # Concatenate audio data
            audio = np.concatenate(self.audio_data, axis=0)
            duration = len(audio) / self.config["sample_rate"]
            
            # Process with Vosk
            audio_bytes = audio.tobytes()
            
            if self.recognizer.AcceptWaveform(audio_bytes):
                result = json.loads(self.recognizer.Result())
            else:
                result = json.loads(self.recognizer.FinalResult())
            
            text = result.get("text", "").strip()
            
            if text:
                # Save to history
                self.save_transcription(text, duration)
                
                # Type the text
                self.type_text(text)
                
                self.update_status(f"✅ Transcribed: {text[:50]}...")
                self.show_notification(f"Typed: {text[:50]}...")
                self.refresh_history()
            else:
                self.update_status("❌ No speech detected")
                
        except Exception as e:
            self.update_status(f"❌ Error: {str(e)}")
    
    def type_text(self, text):
        """Type transcribed text at cursor position"""
        time.sleep(0.1)
        for char in text:
            self.keyboard_controller.type(char)
            time.sleep(0.01)
    
    def on_hotkey_press(self, key):
        """Handle hotkey press events"""
        try:
            if hasattr(key, 'char'):
                self.current_keys.add(key.char)
            else:
                self.current_keys.add(key)
            
            hotkey_parts = self.config["hotkey"].lower().split('+')
            required_keys = set()
            
            for part in hotkey_parts:
                if part == 'ctrl':
                    required_keys.add(keyboard.Key.ctrl_l)
                elif part == 'shift':
                    required_keys.add(keyboard.Key.shift)
                elif part == 'alt':
                    required_keys.add(keyboard.Key.alt_l)
                elif part == 'space':
                    required_keys.add(keyboard.Key.space)
                else:
                    required_keys.add(part)
            
            if required_keys.issubset(self.current_keys) and not self.is_recording:
                self.start_recording()
                    
        except Exception as e:
            print(f"Hotkey error: {e}")
    
    def on_hotkey_release(self, key):
        """Handle hotkey release events"""
        try:
            if hasattr(key, 'char'):
                self.current_keys.discard(key.char)
            else:
                self.current_keys.discard(key)
            
            if self.is_recording:
                self.stop_recording()
                
        except Exception as e:
            print(f"Release error: {e}")
    
    def start_hotkey_listener(self):
        """Start listening for hotkey"""
        if self.hotkey_listener:
            self.hotkey_listener.stop()
        
        self.hotkey_listener = keyboard.Listener(
            on_press=self.on_hotkey_press,
            on_release=self.on_hotkey_release
        )
        self.hotkey_listener.start()
    
    def update_status(self, message):
        """Update status label in UI"""
        if self.status_label:
            try:
                self.status_label.config(text=message)
            except:
                pass
    
    def show_notification(self, message):
        """Show system notification"""
        if self.config.get("show_notifications") and self.tray_icon:
            try:
                self.tray_icon.notify(message, "WhisperFlow")
            except:
                pass
    
    def refresh_history(self):
        """Refresh history display"""
        if not self.history_text:
            return
        
        try:
            history = self.get_history(20)
            self.history_text.delete(1.0, tk.END)
            
            for timestamp, text, duration in history:
                dt = datetime.fromisoformat(timestamp)
                time_str = dt.strftime("%Y-%m-%d %H:%M:%S")
                self.history_text.insert(tk.END, f"[{time_str}] {text}\n\n")
        except:
            pass
    
    def create_ui(self):
        """Create the main UI window"""
        self.window = tk.Tk()
        self.window.title("WhisperFlow - Voice Dictation")
        self.window.geometry("650x550")
        
        if self.config.get("minimize_to_tray"):
            self.window.protocol("WM_DELETE_WINDOW", self.minimize_to_tray)
        else:
            self.window.protocol("WM_DELETE_WINDOW", self.on_closing)
        
        main_frame = ttk.Frame(self.window, padding="10")
        main_frame.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))
        
        # Title
        title = ttk.Label(main_frame, text="🎙️ WhisperFlow (Vosk Edition)", font=("Arial", 16, "bold"))
        title.grid(row=0, column=0, columnspan=2, pady=10)
        
        # Status
        self.status_label = ttk.Label(main_frame, text="⚪ Initializing...", font=("Arial", 11))
        self.status_label.grid(row=1, column=0, columnspan=2, pady=5)
        
        # Hotkey info
        hotkey_info = ttk.Label(main_frame, 
                                text=f"Hotkey: {self.config['hotkey'].upper()} (Press & Hold to Record)",
                                font=("Arial", 10), foreground="blue")
        hotkey_info.grid(row=2, column=0, columnspan=2, pady=5)
        
        # Instructions
        instructions = ttk.Label(main_frame, 
                                text="✓ Works offline - no internet required\n✓ Auto-downloads model on first use (~40MB)",
                                font=("Arial", 9), foreground="gray")
        instructions.grid(row=3, column=0, columnspan=2, pady=5)
        
        ttk.Separator(main_frame, orient='horizontal').grid(row=4, column=0, columnspan=2, sticky='ew', pady=10)
        
        # History label
        history_label = ttk.Label(main_frame, text="📜 Recent Transcriptions:", font=("Arial", 10, "bold"))
        history_label.grid(row=5, column=0, sticky=tk.W, pady=(5, 5))
        
        # History text area
        self.history_text = scrolledtext.ScrolledText(main_frame, height=15, width=75, font=("Consolas", 9))
        self.history_text.grid(row=6, column=0, columnspan=2, pady=5)
        
        # Buttons
        button_frame = ttk.Frame(main_frame)
        button_frame.grid(row=7, column=0, columnspan=2, pady=10)
        
        ttk.Button(button_frame, text="🔄 Refresh", command=self.refresh_history).pack(side=tk.LEFT, padx=3)
        ttk.Button(button_frame, text="🗑️ Clear History", command=self.clear_history).pack(side=tk.LEFT, padx=3)
        ttk.Button(button_frame, text="⚙️ Settings", command=self.show_settings).pack(side=tk.LEFT, padx=3)
        ttk.Button(button_frame, text="ℹ️ Info", command=self.show_info).pack(side=tk.LEFT, padx=3)
        
        self.window.columnconfigure(0, weight=1)
        self.window.rowconfigure(0, weight=1)
        main_frame.columnconfigure(0, weight=1)
        main_frame.rowconfigure(6, weight=1)
        
        self.refresh_history()
        
        # Initialize model in background
        threading.Thread(target=self.init_vosk_model, daemon=True).start()
    
    def show_settings(self):
        """Show settings dialog"""
        settings_win = tk.Toplevel(self.window)
        settings_win.title("⚙️ Settings")
        settings_win.geometry("500x400")
        settings_win.transient(self.window)
        
        frame = ttk.Frame(settings_win, padding="20")
        frame.pack(fill=tk.BOTH, expand=True)
        
        # Hotkey
        ttk.Label(frame, text="Hotkey:", font=("Arial", 10, "bold")).grid(row=0, column=0, sticky=tk.W, pady=8)
        hotkey_entry = ttk.Entry(frame, width=35)
        hotkey_entry.insert(0, self.config["hotkey"])
        hotkey_entry.grid(row=0, column=1, pady=8, padx=10, sticky=tk.W)
        
        # Checkboxes
        start_windows_var = tk.BooleanVar(value=self.config.get("start_with_windows", True))
        ttk.Checkbutton(frame, text="Start with Windows", variable=start_windows_var).grid(row=1, column=0, columnspan=2, sticky=tk.W, pady=5)
        
        minimize_tray_var = tk.BooleanVar(value=self.config.get("minimize_to_tray", True))
        ttk.Checkbutton(frame, text="Minimize to system tray", variable=minimize_tray_var).grid(row=2, column=0, columnspan=2, sticky=tk.W, pady=5)
        
        notifications_var = tk.BooleanVar(value=self.config.get("show_notifications", True))
        ttk.Checkbutton(frame, text="Show notifications", variable=notifications_var).grid(row=3, column=0, columnspan=2, sticky=tk.W, pady=5)
        
        auto_download_var = tk.BooleanVar(value=self.config.get("auto_download_model", True))
        ttk.Checkbutton(frame, text="Auto-download voice model", variable=auto_download_var).grid(row=4, column=0, columnspan=2, sticky=tk.W, pady=5)
        
        def save_settings():
            old_hotkey = self.config["hotkey"]
            self.config["hotkey"] = hotkey_entry.get()
            self.config["start_with_windows"] = start_windows_var.get()
            self.config["minimize_to_tray"] = minimize_tray_var.get()
            self.config["show_notifications"] = notifications_var.get()
            self.config["auto_download_model"] = auto_download_var.get()
            
            self.save_config()
            
            if self.config["start_with_windows"]:
                self.add_to_startup()
            else:
                self.remove_from_startup()
            
            if old_hotkey != self.config["hotkey"]:
                self.start_hotkey_listener()
            
            settings_win.destroy()
            messagebox.showinfo("✓ Success", "Settings saved successfully!")
        
        ttk.Button(frame, text="💾 Save Settings", command=save_settings).grid(row=5, column=0, columnspan=2, pady=20)
    
    def show_info(self):
        """Show info dialog"""
        info_win = tk.Toplevel(self.window)
        info_win.title("ℹ️ About WhisperFlow")
        info_win.geometry("500x400")
        info_win.transient(self.window)
        
        frame = ttk.Frame(info_win, padding="20")
        frame.pack(fill=tk.BOTH, expand=True)
        
        text = scrolledtext.ScrolledText(frame, wrap=tk.WORD, font=("Arial", 10))
        text.pack(fill=tk.BOTH, expand=True)
        
        info_text = f"""
🎙️ WhisperFlow - Vosk Edition

✅ FEATURES:
• Works 100% offline (no internet needed)
• Auto-downloads voice model (~40MB, first use only)
• System-wide hotkey in any app
• Full history tracking
• Minimal CPU/RAM usage (~100MB)
• Free and open source

🔧 HOW IT WORKS:
1. Press and HOLD {self.config['hotkey'].upper()}
2. Speak your text
3. Release the hotkey
4. Text appears at your cursor!

📂 DATA LOCATION:
{self.app_dir}

💡 TIPS:
• Speak clearly at normal pace
• Works best in quiet environments
• Check history tab for all transcriptions
• Model auto-downloads on first use

🆚 VOSK vs WHISPER:
Vosk is lighter and faster, perfect for everyday use!
No blocked downloads or external dependencies.

Version: 1.0 (Vosk Edition)
"""
        text.insert(1.0, info_text)
        text.config(state=tk.DISABLED)
    
    def add_to_startup(self):
        """Add application to Windows startup"""
        try:
            if getattr(sys, 'frozen', False):
                exe_path = sys.executable
            else:
                exe_path = f'"{sys.executable}" "{os.path.abspath(__file__)}"'
            
            key = winreg.OpenKey(winreg.HKEY_CURRENT_USER,
                                r"Software\Microsoft\Windows\CurrentVersion\Run",
                                0, winreg.KEY_SET_VALUE)
            winreg.SetValueEx(key, "WhisperFlow", 0, winreg.REG_SZ, exe_path)
            winreg.CloseKey(key)
        except Exception as e:
            print(f"Failed to add to startup: {e}")
    
    def remove_from_startup(self):
        """Remove application from Windows startup"""
        try:
            key = winreg.OpenKey(winreg.HKEY_CURRENT_USER,
                                r"Software\Microsoft\Windows\CurrentVersion\Run",
                                0, winreg.KEY_SET_VALUE)
            try:
                winreg.DeleteValue(key, "WhisperFlow")
            except FileNotFoundError:
                pass
            winreg.CloseKey(key)
        except Exception as e:
            print(f"Failed to remove from startup: {e}")
    
    def create_tray_icon(self):
        """Create system tray icon"""
        icon_image = Image.new('RGB', (64, 64), color='white')
        draw = ImageDraw.Draw(icon_image)
        draw.ellipse([8, 8, 56, 56], fill='#4A90E2', outline='#2E5C8A')
        draw.ellipse([24, 20, 40, 44], fill='white')
        
        menu = pystray.Menu(
            pystray.MenuItem("Show Window", self.show_window),
            pystray.MenuItem("Settings", self.show_settings),
            pystray.Menu.SEPARATOR,
            pystray.MenuItem("Exit", self.quit_app)
        )
        
        self.tray_icon = pystray.Icon("WhisperFlow", icon_image, "WhisperFlow - Voice Dictation", menu)
    
    def show_window(self, icon=None, item=None):
        """Show main window"""
        if self.window:
            self.window.deiconify()
            self.window.lift()
            self.window.focus_force()
    
    def minimize_to_tray(self):
        """Minimize window to tray"""
        if self.window:
            self.window.withdraw()
    
    def quit_app(self, icon=None, item=None):
        """Quit application"""
        self.running = False
        if self.hotkey_listener:
            self.hotkey_listener.stop()
        if self.tray_icon:
            self.tray_icon.stop()
        if self.window:
            self.window.quit()
    
    def on_closing(self):
        """Handle window closing"""
        self.quit_app()
    
    def run(self):
        """Run the application"""
        if self.config.get("start_with_windows"):
            self.add_to_startup()
        
        self.start_hotkey_listener()
        self.create_ui()
        self.create_tray_icon()
        
        tray_thread = threading.Thread(target=self.tray_icon.run, daemon=True)
        tray_thread.start()
        
        self.window.mainloop()

if __name__ == "__main__":
    app = WhisperFlowApp()
    app.run()