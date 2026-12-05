import os

def create_structure():
    dirs = [
        "data/raw",
        "data/processed",
        "models",
        "src",
        "dashboard",
        "notebooks",
        "logs"
    ]
    base_path = r"c:\Users\user\Documents\Coding\Task4"
    for d in dirs:
        path = os.path.join(base_path, d)
        os.makedirs(path, exist_ok=True)
        print(f"Created: {path}")

if __name__ == "__main__":
    create_structure()
