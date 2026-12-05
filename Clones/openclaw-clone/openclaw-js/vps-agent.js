import ollama from "ollama";
import { execSync } from "node:child_process";

// VPS Configuration
const host = "http://72.61.236.122:11434";
const model = "mistral:latest";

function executeCommand(cmd = '') {
    try {
        console.log(`Executing: ${cmd}`);
        const result = execSync(cmd, { stdio: 'pipe' });
        return result.toString();
    } catch (error) {
        return `Error: ${error.message}\n${error.stderr ? error.stderr.toString() : ''}`;
    }
}

const functionMapping = {
    executeCommand,
};

const SYSTEM_PROMPT = `You are an expert AI assistant. You can execute shell commands using the 'executeCommand' tool.
Analyze the query, plan steps, and respond in JSON format.

Response Format (JSON):
{
    "type": "tool_call" | "text",
    "finalOutput": boolean,
    "text_content": string,
    "tool_call": {
        "tool_name": "executeCommand",
        "params": [string]
    }
}`;

const messages = [
    { role: 'system', content: SYSTEM_PROMPT }
];

export async function run(query = '') {
    messages.push({ role: 'user', content: query });

    // Auto-detect model if mistral:latest fails or is not found
    let activeModel = model;
    try {
        const specs = await ollama.list({ host });
        const availableModels = specs.models.map(m => m.name);
        console.log("Available on VPS:", availableModels);

        if (!availableModels.includes(activeModel)) {
            if (availableModels.length > 0) {
                // If mistral:latest isn't there, try 'mistral' or the first one
                const betterMatch = availableModels.find(m => m.startsWith('mistral')) || availableModels[0];
                activeModel = betterMatch;
                console.log(`Model '${model}' not found. Falling back to '${activeModel}'`);
            }
        }
    } catch (e) {
        console.warn("Could not list models, continuing with default:", e.message);
    }

    while (true) {
        try {
            const response = await ollama.chat({
                model: activeModel,
                messages: messages,
                format: 'json',
                host: host
            });

            const content = response.message.content;
            console.log("Response:", content);

            let parsedOutput;
            try {
                parsedOutput = JSON.parse(content);
            } catch (e) {
                messages.push({ role: 'user', content: "Invalid JSON. Please provide a valid JSON response." });
                continue;
            }

            if (parsedOutput.type === 'tool_call' && parsedOutput.tool_call) {
                const { tool_name, params } = parsedOutput.tool_call;
                if (functionMapping[tool_name]) {
                    const output = functionMapping[tool_name](...(params || []));
                    messages.push({ role: 'assistant', content: content });
                    messages.push({ role: 'user', content: `Output: ${output}` });
                    if (parsedOutput.finalOutput) break;
                    continue;
                }
            } else {
                console.log("Agent:", parsedOutput.text_content);
                if (parsedOutput.finalOutput) break;
                break;
            }
        } catch (error) {
            console.error("Error:", error.message);
            break;
        }
    }
}

// Auto-run if executed directly
if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
    run("list files in current directory");
}
