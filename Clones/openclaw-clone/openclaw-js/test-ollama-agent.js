import { run } from "./ollama-agent.js";

async function test() {
    console.log("Starting Ollama Agent Test...");
    try {
        await run("list the files in the current directory and find package.json");
    } catch (e) {
        console.error("Test failed:", e);
    }
}

test();
