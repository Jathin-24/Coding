import argparse
import json
from .agent import CodebaseSummarizerAgent

def run_from_cli():
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", required=True, help="Path to the repository to summarize")
    parser.add_argument("--out", required=False, help="Optional output path for JSON results")
    args = parser.parse_args()
    agent = CodebaseSummarizerAgent()
    summary = agent.run_summary(args.repo)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(summary, f, indent=2, ensure_ascii=False)
        print(f"Saved summary to {args.out}")
    else:
        print(json.dumps(summary, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    run_from_cli()
