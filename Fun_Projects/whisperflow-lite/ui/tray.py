from PySide6.QtWidgets import QApplication, QSystemTrayIcon, QMenu
from PySide6.QtGui import QIcon
import sys
import os

def start_tray():
    app = QApplication(sys.argv)

    icon_path = os.path.join(os.path.dirname(__file__), "mic.ico")
    tray = QSystemTrayIcon(QIcon(icon_path))

    menu = QMenu()
    exit_action = menu.addAction("Exit")
    exit_action.triggered.connect(app.quit)

    tray.setContextMenu(menu)
    tray.setToolTip("Whisperflow MVP")
    tray.show()

    sys.exit(app.exec())
