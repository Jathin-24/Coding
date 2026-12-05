from faster_whisper import WhisperModel

model = WhisperModel(
    "small.en",
    compute_type="int8"
)

def transcribe(audio):
    segments, _ = model.transcribe(audio)
    return " ".join(seg.text.strip() for seg in segments)
