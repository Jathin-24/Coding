import os
from typing import Dict, List, Tuple
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM, TextIteratorStreamer
import torch
from threading import Thread

# ---------------- CONFIG ----------------
MODELS: Dict[str, str] = {
    "gpt2": r"C:\Users\user\.cache\huggingface\hub\models--gpt2\snapshots\607a30d783dfa663caf39e06633721c8d4cfcd7e",
    "gpt-neo-125M": r"C:\Users\user\.cache\huggingface\hub\models--EleutherAI--gpt-neo-125M\snapshots\<your_snapshot_hash>"
}
DEFAULT_MODEL = "gpt2"
DEVICE = "cpu"
DTYPE = torch.float32

# ---------------- APP ----------------
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CONVERSATIONS: Dict[str, List[Dict[str, str]]] = {}
LOADED: Dict[str, Tuple[AutoTokenizer, AutoModelForCausalLM]] = {}

class ChatRequest(BaseModel):
    session_id: str
    model: str
    message: str
    max_new_tokens: int = 64
    temperature: float = 0.7
    top_p: float = 0.9
    stream: bool = False

class ModelsResponse(BaseModel):
    models: List[str]

def load_model(model_name: str):
    if model_name not in MODELS:
        raise HTTPException(status_code=404, detail=f"Unknown model: {model_name}")
    if model_name in LOADED:
        return LOADED[model_name]

    model_path = MODELS[model_name]
    if not os.path.exists(model_path):
        raise HTTPException(status_code=404, detail=f"Model path not found: {model_path}")

    tokenizer = AutoTokenizer.from_pretrained(model_path)
    model = AutoModelForCausalLM.from_pretrained(model_path, torch_dtype=DTYPE).to(DEVICE)
    LOADED[model_name] = (tokenizer, model)
    return tokenizer, model

def build_prompt(history, new_user_message):
    lines = []
    for m in history:
        lines.append(f"{m['role'].capitalize()}: {m['content']}")
    lines.append(f"User: {new_user_message}")
    lines.append("Assistant:")
    return "\n".join(lines)

@app.get("/models", response_model=ModelsResponse)
def list_models():
    return ModelsResponse(models=list(MODELS.keys()))

@app.post("/chat")
async def chat(req: ChatRequest):
    tokenizer, model = load_model(req.model)
    history = CONVERSATIONS.get(req.session_id, [])
    prompt_text = build_prompt(history, req.message)

    input_ids = tokenizer(prompt_text, return_tensors="pt").input_ids

    pad_id = tokenizer.pad_token_id if tokenizer.pad_token_id else tokenizer.eos_token_id
    gen_kwargs = {
        "input_ids": input_ids,
        "max_new_tokens": req.max_new_tokens,
        "temperature": req.temperature,
        "top_p": req.top_p,
        "do_sample": True,
        "pad_token_id": pad_id,
    }

    if req.stream:
        streamer = TextIteratorStreamer(tokenizer, skip_prompt=True, skip_special_tokens=True)
        gen_kwargs["streamer"] = streamer
        thread = Thread(target=model.generate, kwargs=gen_kwargs)
        thread.start()

        def event_stream():
            for token in streamer:
                yield token
        return StreamingResponse(event_stream(), media_type="text/plain")

    outputs = model.generate(**gen_kwargs)
    full_text = tokenizer.decode(outputs[0], skip_special_tokens=True)
    assistant_reply = full_text.split("Assistant:")[-1].strip()

    history.append({"role": "user", "content": req.message})
    history.append({"role": "assistant", "content": assistant_reply})
    CONVERSATIONS[req.session_id] = history

    return {"response": assistant_reply, "session_id": req.session_id, "model": req.model, "history": history[-10:], "device": DEVICE}

@app.post("/reset")
async def reset_session(req: Request):
    data = await req.json()
    session_id = data.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    CONVERSATIONS.pop(session_id, None)
    return {"ok": True}