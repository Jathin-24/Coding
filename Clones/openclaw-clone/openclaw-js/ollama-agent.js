import { Ollama } from 'ollama';
import { execSync } from "node:child_process";
import fs from "node:fs";

// Load .env manually if not already loaded (for zero-config)
let apiKey = process.env.OLLAMA_API_KEY;
if (!apiKey && fs.existsSync('.env')) {
    const envContent = fs.readFileSync('.env', 'utf-8');
    const match = envContent.match(/OLLAMA_API_KEY=(.*)/);
    if (match) apiKey = match[1].trim();
}

const ollama = new Ollama({
    host: 'https://ollama.com',
    headers: { Authorization: 'Bearer ' + apiKey },
});

const model = "gpt-oss:120b";

function executeCommand(cmd = '') {
    try {
        console.log(`Executing: ${cmd}`);
        const result = execSync(cmd, { stdio: 'pipe' });
        return result.toString();
    } catch (error) {
        return `Error executing command: ${error.message}\n${error.stderr ? error.stderr.toString() : ''}`;
    }
}

const functionMapping = {
    executeCommand,
};

const SYSTEM_PROMPT = `You are an expert AI assistant that can control the user's machine by executing shell commands.
Analyze the user's query and plan the necessary steps. Use the 'executeCommand' tool to perform actions.

Available Tools:
- executeCommand(command: string): Executes a command in the shell and returns the output.

Response Format:
You MUST respond in JSON format with the following structure:
{
    "type": "tool_call" | "text",
    "finalOutput": boolean (true if this is the final response to the user),
    "text_content": string (your explanation or final answer),
    "tool_call": {
        "tool_name": "executeCommand",
        "params": [string]
    } (optional)
}

Example for tool call:
{
    "type": "tool_call",
    "finalOutput": false,
    "tool_call": {
        "tool_name": "executeCommand",
        "params": ["ls -la"]
    }
}

Example for final text:
{
    "type": "text",
    "finalOutput": true,
    "text_content": "I have listed the files for you."
}`;

const messages = [
    { role: 'system', content: SYSTEM_PROMPT }
];

export async function run(query = '') {
    messages.push({ role: 'user', content: query });

    while (true) {
        try {
            const response = await ollama.chat({
                model: model,
                messages: messages,
                format: 'json',
            });

            const content = response.message.content;
            console.log("Raw Ollama Response:", content);

            let parsedOutput;
            try {
                parsedOutput = JSON.parse(content);
            } catch (e) {
                console.error("Failed to parse JSON response from Ollama");
                messages.push({ role: 'user', content: "Your last response was not valid JSON. Please provide a valid JSON response." });
                continue;
            }

            if (parsedOutput.type === 'tool_call' && parsedOutput.tool_call) {
                const { tool_name, params } = parsedOutput.tool_call;

                if (functionMapping[tool_name]) {
                    const toolOutput = functionMapping[tool_name](...(params || []));
                    console.log(`Tool Output:`, toolOutput);

                    messages.push({
                        role: 'assistant',
                        content: content
                    });

                    messages.push({
                        role: 'user',
                        content: `Tool Output (${tool_name}): ${toolOutput}`
                    });

                    if (parsedOutput.finalOutput) break;
                    continue;
                } else {
                    messages.push({ role: 'user', content: `Tool ${tool_name} not found.` });
                }
            } else if (parsedOutput.type === 'text') {
                console.log("Agent:", parsedOutput.text_content);
                if (parsedOutput.finalOutput) break;
                // If it's just text but not final, we might want to ask for the next step or just break
                break;
            }

            if (parsedOutput.finalOutput) break;

        } catch (error) {
            console.error("Error in agent loop:", error);
            break;
        }
    }
}

// Example usage (uncomment to test):
run("list the files in the current directory");
