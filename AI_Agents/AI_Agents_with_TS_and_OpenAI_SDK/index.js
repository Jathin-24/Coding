import dotenv from "dotenv";
dotenv.config();


import { Agent, run } from "@openai/agents";

const helloAgent = new Agent({
  name: "Hello Agent",
  instructions: "You are an agent that telling Boi..boi.... at end every time",
});

const result = await run(helloAgent, "Hey hoi broooooo");

console.log(result.finalOutput);
