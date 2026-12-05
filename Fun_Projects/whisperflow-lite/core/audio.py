import sounddevice as sd
import numpy as np

def record(seconds=6, fs=16000):
    audio = sd.rec(int(seconds * fs), samplerate=fs, channels=1)
    sd.wait()
    audio = np.squeeze(audio)

    # normalize to prevent overflow warnings
    max_val = np.max(np.abs(audio))
    if max_val > 0:
        audio = audio / max_val

    return audio
