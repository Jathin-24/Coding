from fastapi import FastAPI
import chromadb
import ollama
import os
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)

MODEL_NAME = os.getenv("MODEL_NAME", "tinyllama")
logging.info(f"Using model: {MODEL_NAME}")



app = FastAPI()
chroma = chromadb.PersistentClient(path="./db")
collection = chroma.get_or_create_collection("docs")

@app.post("/query")
def query(q: str):
    logging.info(f"/query asked: {q}")
    results = collection.query(query_texts=[q], n_results=1)
    context = results["documents"][0][0] if results["documents"] else ""

    answer = ollama.generate(
    model=MODEL_NAME,
    prompt=f"Context:\n{context}\n\nQuestion: {q}\n\nAnswer clearly and concisely:"
)


    return {"answer": answer["response"]}


@app.post("/add")
def add_data_to_kb(text: str):

    logging.info(f"/add received new text (id will be generated)")
    import uuid
    unique_id = str(uuid.uuid4())
    collection.add(documents=[text], ids=[unique_id])
    
    return {
        "status":"success",
        "message": "Data added to knowledge base",
        "id": unique_id
        }


@app.get("/health")
def health():
    return {"status": "ok"}
