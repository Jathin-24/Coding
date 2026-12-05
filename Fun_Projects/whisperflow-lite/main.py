import threading
from hotkey import start as start_hotkey
from ui.tray import start_tray

if __name__ == "__main__":
    start_hotkey()
    start_tray()
