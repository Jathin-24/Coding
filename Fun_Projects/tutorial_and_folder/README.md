# 📚 The TUT Ecosystem: Master Guide

Welcome to the **TUT** project! This repository contains a suite of tools designed to help self-taught developers manage their learning resources directly alongside their code.

## 📂 Project Structure

| Folder | Project | Status | Description |
|--------|---------|--------|-------------|
| `tut/` | **CLI Tool** | ✅ Live | Power-user terminal tool to link, manage, and open tutorials. |
| `tut-extension/` | **VS Code Extension** | ✅ **Published** | View, manage, and **fetch transcripts** directly within your IDE. |
| `tut-gui/` | **System Tray App** | 📅 Planned | Global access to your learning history from your taskbar. |

---

## 🛠️ Folder 1: `tut` (CLI Tool)
This is the heart of the ecosystem. It is a Node.js-based terminal application.

### How to Run & Develop
1.  **Enter the folder**: `cd tut`
2.  **Install tools**: `npm install`
3.  **Build**: `npm run build`
4.  **Install Globally**: `npm link`
5.  **Run**: Just type `tut` or `ta`, `tg`, `ti` (if shell integration is on).

### Key Features
- Detects YouTube vs Documentation links automatically.
- Supports multiple links per folder.
- High-performance shell integration for CMD & PowerShell.

---

## 🛠️ Folder 2: `tut-extension` (VS Code Extension)
This extension lets you view and open your project tutorials without leaving VS Code.

### 🌟 New Capabilities
- **Offline Content**: Can now fetch and save **YouTube Transcripts** and Website text for offline reading!
- **Markdown Notes**: Edit notes in full markdown files that auto-sync to your dashboard.
- **Team Sharing**: Commit the `.tutorial.json` file to share learning resources with your team.

### How to Run & Develop
1.  **Enter the folder**: `cd tut-extension`
2.  **Install tools**: `npm install`
3.  **Launch**: Press `F5` in VS Code to open a new window with the extension running.
4.  **Package**: Run `npx vsce package` to generate a `.vsix` file for installation.

---

## 🏗️ The Data Architecture
All tools in this folder are designed to be "Inter-compatible." 
- They all read from the same `.tutorial.json` files.
- They all share the same Global Registry in `~/.tut/registry.json`.
- This means you can add a link in the CLI and see it instantly in VS Code!

---
**Happy Learning!** 🚀
