# LinkedIn Post 1: The NPM Package (CLI)

**I just published my first ever NPM package! 📦**

As a developer, I live in my terminal. But I realized I was wasting so much time context-switching. I’d be deep in a project directory, but then have to Alt-Tab to Chrome to find the specific tutorial or documentation page I was using for that project.

I wanted a way to link resources deeply to the *folder* I was working in.

So I built **TUT-Manager**.

It’s a CLI tool that lets you "pin" URLs to your current directory.
Structure your learning like you structure your code.

Just type:
`tut add <url>`

And when you come back to this project 3 months from now? Just type `tut go`, and you pick up exactly where you left off.

It automatically detects if you're watching a YouTube video or reading Docs, and even integrates into your shell to give you shortcuts like `tg` (tut go) and `ta` (tut add).

It’s simple, it’s fast, and it solves a problem I face every single day.

If you want to try it out:
`npm install -g tut-manager`

[Link to NPM: https://www.npmjs.com/package/tut-manager]

#opensource #npm #javascript #cli #productivity

---

# LinkedIn Post 2: The VS Code Extension

**I finally built my first VS Code Extension! 🚀**

I’ve been using VS Code for years, but I’ve always been intimidated by the idea of extending it. This weekend, I decided to finally dive into the API.

The problem I wanted to solve: **Tab Clutter.**

I hate having 50 browser tabs open while I'm trying to code. I wanted my project-specific learning resources to live *inside* my editor, right next to my code.

So I built the **TUT Dashboard**.

It’s an extension that scans your project for linked resources and puts them in a clean sidebar view. It's not just for video tutorials—it handles everything:
- 📖 **Documentation**: Pin the official docs so you never lose the page.
- 🌐 **Websites**: Save helpful blog posts or StackOverflow threads.
- 🎬 **YouTube**: Visualizes video links with thumbnails.

**Key Features:**
- Open project → See all relevant links in the sidebar.
- Add new resources directly from the editor.
- Click a link → Read without losing your flow.

I’m also working on a feature to fetch video transcripts offline (coming soon!), so you don't even need the browser for video tutorials.

It was a huge learning experience navigating the VS Code API, but seeing my own icon in the Activity Bar feels pretty great.

Check it out on the Marketplace:
[Link to Marketplace: https://marketplace.visualstudio.com/items?itemName=Jathin-24.tut-extension]

#vscode #extension #webdev #learning #productivity
