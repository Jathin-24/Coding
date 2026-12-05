import chromadb

def main():
    client = chromadb.PersistentClient(path="./db")
    collection = client.get_or_create_collection("docs")

    with open("k8s.txt", "r") as f:
        text = f.read()

    collection.add(documents=[text], ids=["k8s"])

    print("Embedding stored in Chroma")


if __name__ == "__main__":
    main()