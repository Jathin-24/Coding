# SetupX: CLI & Website Integration Guide

## How Website Commands Work with the CLI

### The Flow:

1. **User Submits Tool via Website** → Admin Dashboard receives submission
2. **Admin Approves Tool** → Tool data gets added to `cli-node/src/registry.json`
3. **CLI Reads Registry** → The `setupx` command automatically has access to the new tool
4. **User Runs Command** → `setupx get <tool-name>` installs the approved tool

### Example:

**Website Display:**
```
Tool: Rust 🦀
Command: setupx get rust
```

**What Happens:**
1. When you click "Copy" on the website, it copies: `setupx get rust`
2. When you paste and run that command in your terminal, the CLI:
   - Reads `registry.json`
   - Finds the "rust" entry
   - Checks if Rust is already installed (NEW FEATURE!)
   - Executes the platform-specific install command

### Registry Structure:

The `registry.json` file is the **single source of truth** for both:
- ✅ The website (displays available tools)
- ✅ The CLI (executes installations)

```json
{
  "rust": {
    "name": "Rust",
    "description": "Systems programming language",
    "icon": "🦀",
    "category": "Languages",
    "versions": [{
      "version": "1.75.0",
      "commands": {
        "win32": "winget install Rustlang.Rust.MSVC --silent",
        "darwin": "brew install rust",
        "linux": "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
      }
    }]
  }
}
```

## Pre-Installation Check (NEW!)

Before installing, SetupX now checks if the tool already exists:

```bash
$ setupx get git

✅ Git is already installed (version 2.43.0)
? Do you want to reinstall? (y/N)
```

This prevents:
- ❌ Accidental reinstalls
- ❌ Version conflicts
- ❌ Wasted time

## Adding New Tools

### Via Website (Recommended):
1. Click "Submit Tool" button
2. Fill out the form with tool details
3. Admin reviews and approves
4. Tool automatically becomes available in CLI

### Manually (Advanced):
1. Edit `cli-node/src/registry.json`
2. Add your tool following the schema
3. Save the file
4. Immediately available via `setupx get <your-tool>`

## Platform Support

SetupX automatically detects your OS and uses the correct command:

| Platform | Package Manager | Example |
|----------|----------------|---------|
| Windows  | winget         | `winget install Git.Git` |
| macOS    | Homebrew       | `brew install git` |
| Linux    | APT/Snap       | `apt install git` |
