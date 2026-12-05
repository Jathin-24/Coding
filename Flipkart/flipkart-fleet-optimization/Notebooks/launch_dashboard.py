
from pyngrok import ngrok
import subprocess
import time

# Kill existing streamlit processes
!pkill streamlit

# Start streamlit in background
import subprocess
process = subprocess.Popen(
    ["streamlit", "run", "app.py", "--server.port", "8501"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE
)

# Wait for streamlit to start
time.sleep(5)

# Create ngrok tunnel
public_url = ngrok.connect(8501)
print(f"\n{'='*60}")
print(f"✅ DASHBOARD IS LIVE!")
print(f"{'='*60}")
print(f"\n🌐 Public URL: {public_url}")
print(f"\n📱 Access your dashboard at the URL above")
print(f"\nThe dashboard will auto-refresh every 5 seconds")
print(f"{'='*60}")
