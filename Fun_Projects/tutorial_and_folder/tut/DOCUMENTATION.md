# 📚 TUT: The Complete Technical & Architectural Guide

Welcome to the internal documentation for **TUT**. This guide is designed for beginners and developers alike to understand exactly how this tool is built, how it handles data, and how the different components communicate.

---

## 1. High-Level Architecture
TUT is a **Node.js Command Line Interface (CLI)** tool written in **TypeScript**.

### The Workflow:
1.  **User Input**: You type a command (e.g., `tut go`).
2.  **Command Routing**: `src/index.ts` determines which command you ran.
3.  **Data Retrieval**: The tool looks for a `.tutorial.json` file in your current folder.
4.  **Action**: The tool executes the logic (e.g., opening a browser or listing tutorials).

---

## 2. File-by-File Breakdown

### 📂 Root Directory
*   **`package.json`**: The heart of the project. It defines the name (`tut`), the version, and the dependencies. The `"bin"` section tells Windows that when you type `tut`, it should execute `dist/index.js`.
*   **`tsconfig.json`**: Configures the TypeScript compiler. It tells the system to output the runnable JavaScript into the `dist/` folder.
*   **`.tutorial.json`**: This is a local data file created in your project folders. It stores your links.

### 📂 `src/types/` (The Blueprint)
*   **`index.ts`**: Defines **Interfaces**. Interfaces are like "contracts" that tell TypeScript exactly what a Tutorial object should look like (it must have a name, a URL, an ID, etc.). This prevents bugs by making sure we don't forget important data piece.

### 📂 `src/utils/` (The Utility Belt)
These files contain "helper" functions used by multiple commands.
*   **`config.ts`**: The most complex helper. It:
    *   Reads/Writes `.tutorial.json`.
    *   Generates unique IDs so we can distinguish between two tutorials in the same folder.
    *   **Migration Logic**: It checks if your file is in the "Old Format" (single link) and automatically converts it to the "New Format" (list of links).
*   **`registry.ts`**: Handles the **Global Registry** stored in your home directory (`~/.tut/registry.json`). This allows `tut list` to work even when you aren't inside a specific project folder.
*   **`activity.ts`**: Manages the `history.json` file, logging every time you open a link.
*   **`browser.ts`**: A tiny wrapper around the `open` package that launches your default browser.

### 📂 `src/commands/` (The Action Heroes)
This is where the user-facing logic lives.
*   **`add.ts`**: Uses `inquirer` to prompt you for data and `config.ts` to save it.
*   **`go.ts`**: Logic for opening links. If there are multiple links, it builds a checkbox list. It uses a `for...of` loop to open every link you checked.
*   **`edit.ts`**: Shows a list of tutorials, lets you pick one, and updates its data in the JSON file.
*   **`check.ts`**: A **silent command**. It outputs nothing if no tutorials exist, but prints a beautiful summary if they do. This is the secret sauce for Shell Integration.
*   **`rm.ts`**: Handles deletion. It can delete a single link by ID or the entire file if you use the `--all` flag.
*   **`interactive.ts`**: The main menu you see when you just type `tut`.

---

## 3. Deep Dive: Multiple Links Logic

### Why IDs?
When we added support for multiple links, we couldn't just rely on the "Name" to find a tutorial (you might have two tutorials called "Docs"). We introduced a `generateId()` function in `utils/config.ts` that creates a unique string (e.g., `lzp1k2j9`) for every link.

### How Data is Stored
**Before (Single Link):**
```json
{
  "name": "React Tutorial",
  "url": "https://..."
}
```

**After (Multiple Links):**
```json
{
  "tutorials": [
    { "id": "id1", "name": "Basic Docs", "url": "..." },
    { "id": "id2", "name": "Video Course", "url": "..." }
  ]
}
```

---

## 4. Deep Dive: Terminal Integration

### CMD Integration (`shell/cmd_init.bat`)
CMD doesn't have a "profile" like PowerShell. Instead, we use `doskey`.
*   `doskey cd=cd $* ^& tut check`
*   This redefines the `cd` command. The `$*` passes your path through, and the `&` runs the second command (`tut check`) immediately after.

### PowerShell Integration (`shell/powershell.ps1`)
PowerShell is more advanced. We create a "Function Wrapper".
*   We create a function called `Set-LocationWithTut`.
*   It performs the real `cd` (Set-Location).
*   Then it uses `Get-Content` to read the JSON and `Write-Host` to colorize the output if it finds tutorials.

---

## 5. Third-Party Libraries (The Building Blocks)
1.  **Commander.js**: Handles the terminal "routing" (making sure `tut add` goes to the right file).
2.  **Inquirer.js**: Handles the beautiful terminal UI (lists, checkboxes, input prompts).
3.  **Chalk**: The library that allows us to use colors like `cyan`, `green`, and `bold` in a plain black terminal.
4.  **Open**: A package that handles the cross-platform complexity of opening a browser on Windows, Mac, or Linux.

---

## 6. How to Modify This Project
1.  **Change a Command**: Go to `src/commands/[command].ts`.
2.  **Change Colors/UI**: Look for `chalk` strings or `inquirer` objects.
3.  **Apply Changes**:
    *   Run `npm run build` (This updates the files in the `dist/` folder).
    *   The global `tut` command will update automatically because it is "linked" to that folder.

---

*This document was created to help you understand your project. Feel free to edit this file as you add more features!*
