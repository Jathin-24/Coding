import sqlite3

conn = sqlite3.connect("history.db", check_same_thread=False)

conn.execute("""
CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
)
""")

def save(text):
    conn.execute("INSERT INTO history(text) VALUES (?)", (text,))
    conn.commit()
