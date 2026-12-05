# LinkedIn Post Draft (v2)

I hate tab clutter.

Whenever I'm learning a new tech stack, I end up with 20 chrome tabs open—documentation, YouTube tutorials, stack overflow threads. By the time I actually start coding, I’ve lost track of which tab belonged to which part of the project.

I wanted a way to "pin" these resources directly to the project folder I'm working on, so they open up *with* my code.

So I built **TUT**.

It’s a simple ecosystem (CLI + VS Code Extension) that manages your learning resources for you.

**How I use it:**
1.  **In the Terminal**: I use the CLI (`tut`) to strictly link a tutorial to my current directory. `tut add <url>`. That's it.
2.  **In VS Code**: I opened up the extension APIs and built a dashboard that reads those links. Now, when I open "Project A", only the relevant docs for Project A show up in my sidebar.

No more "Tab Bankruptcy". No more searching through history.

**What works right now:**
✅ CLI tool for quick management from the terminal.
✅ VS Code Sidebar to view/open project-specific links.
✅ A "Global Registry" to see my entire learning history across all projects.

**What I'm building next:**
🚧 **Offline Mode**: I'm working on a feature to fetch and scrape transcripts from YouTube videos/Docs so you can read them as markdown files directly in VS Code (no browser needed!).

I'm open-sourcing it because I figured other devs might have the same headache.

[Link to Repo]

#coding #productivity #opensource #vscode #developer
