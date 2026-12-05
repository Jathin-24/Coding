from browser_use import Agent, ChatGoogle
from dotenv import load_dotenv
import asyncio

load_dotenv()

# @sandbox()
async def main():
    llm = ChatGoogle(model="gemini-3-flash-preview")
    task = "open chatgpt and ask it how to install postgresql and print the response of chatgpt in terminal"
    agent = Agent(task=task, llm=llm)
    await agent.run()

if __name__ == "__main__":
    asyncio.run(main())