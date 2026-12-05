import sounddevice as sd
try:
    print("Available devices:")
    print(sd.query_devices())
    print("\nDefault Input Device:", sd.default.device[0])
except Exception as e:
    print("Error:", e)
