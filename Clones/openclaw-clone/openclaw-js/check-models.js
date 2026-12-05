import { Ollama } from 'ollama';
import fs from "node:fs";

// Load .env manually
let apiKey = process.env.OLLAMA_API_KEY;
if (!apiKey && fs.existsSync('.env')) {
    const envContent = fs.readFileSync('.env', 'utf-8');
    const match = envContent.match(/OLLAMA_API_KEY=(.*)/);
    if (match) apiKey = match[1].trim();
}

console.log("Using API Key:", apiKey ? "FOUND" : "NOT FOUND");

async function check() {
    console.log("\n--- Checking Authenticated Ollama.com ---");
    try {
        const ollamaAuth = new Ollama({
            host: 'https://ollama.com',
            headers: { Authorization: `Bearer ${apiKey}` },
        });
        const tags = await ollamaAuth.list();
        console.log("Available Models:", JSON.stringify(tags.models.map(m => m.name)));
    } catch (e) {
        console.error("Auth Error:", e.message);
    }

    console.log("\n--- Checking VPS (72.61.236.122) ---");
    try {
        const ollamaVPS = new Ollama({
            host: 'http://72.61.236.122:11434',
        });
        const tags = await ollamaVPS.list();
        console.log("VPS Models:", JSON.stringify(tags.models.map(m => m.name)));
    } catch (e) {
        console.error("VPS Error:", e.message);
    }
}

check();
