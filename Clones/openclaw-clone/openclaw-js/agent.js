import OpenAI from "openai";
import { z } from "zod";
import { exec, execSync } from "node:child_process";
import { zodTextFormat } from "openai/helpers/zod.mjs";
import { text } from "node:stream/consumers";

// OPENAI_API_KEY (env)
const client = new OpenAI({
    apiKey: ''
});

function executeCommand(cmd = '') {
    const result = execSync(cmd);
    return result.toString();
}

const functionMapping = {
    executeCommand,
}


const SYSTEM_PROMPT = ` You are a expert AI assistant that is expert in controlling the user's machine. Analyze the user's query carefully and plan the steps on what needs to be done. Then based on the user query you can create commands and them call the tool to run that command and execute on the users machine.

Available Tools:
- executeCommand(command: string): Output from the command line

You can use executeCommand tool to execute any command`;

const outputSchema = z.object({
    type: z.enum(['tool_call', 'text']).describe('what kind of response is this'),
    finalOutput:z.boolean().describe('if this is the last message of the chat'),
    text_content: z.string().optional().nullable().describe('text content if type is text'),
    tool_call: z.object({
        tool_name: z.string().describe('name of the tool'),
        params: z.array(z.string()),
    }).optional().nullable().describe('the params to call the tools if type is toll_call')
}
)

const messages = [{
    role: 'system',
    content: SYSTEM_PROMPT,

}]

export async function run(query = '') {
    messages.push({ role: 'user', content: query });
    while (true) {


        const result = client.responses.parse({
            model: 'gpt-4.1',
            text: {
                format: zodTextFormat(outputSchema, 'output')
            },
            input: messages,
        });

        const parsedOutput = output_parsed;

        switch (parsedOutput.type) {
            case 'tool_call':
                {
                    if(parsedOutput.tool_call) {
                        const { params, tool_name } = parsedOutput.tool_call;
                        console.log(`Tool Call: ${tool_name}: ${params}`);

                        if (functionMapping[tool_name]) {
                            const toolOutput = functionMapping[tool_name](...params);

                            console.log(`Tool Output (${tool_name}) `, toolOutput);
                            messages.push({
                                role: 'developer', content: JSON.stringify({
                                    tool_name,
                                    params,
                                    tool_output: toolOutput,
                                }),
                            });
                            continue;
                        }
                    }
                    
                }
                break;
            case 'text':
                {
                    console.log('Text', text)
                }
                break;
        }
        console.log(`Agent Says:`, JSON.stringify((await result).output_parsed, null, 2));

    }

}