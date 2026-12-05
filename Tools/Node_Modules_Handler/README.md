# 📦 Node Modules Handler (NMH)

A lightweight CLI tool to track, manage, and bulk-delete `node_modules` folders across multiple projects to reclaim disk space.

## 📁 Directory Structure

```text
Node_Modules_Handler/
├── bin/
│   └── nmh.js          # CLI entry point (global 'nmh' command)
├── src/
│   ├── index.js        # Main orchestrator & command router
│   ├── commands/       # Implementation of CLI commands
│   │   ├── scan.js     # Finds node_modules & saves to registry
│   │   ├── clean.js    # Bulk deletes tracked node_modules
│   │   ├── list.js     # Displays all tracked projects
│   │   ├── track.js    # Adds current directory to registry
│   │   ├── status.js   # Displays space used/saved stats
│   │   └── hook.js     # Generates PowerShell auto-track code
│   └── utils/          # Shared helper functions
│       ├── colors.js   # Terminal styling
│       ├── filesystem.js # Disk operations & size calculation
│       └── registry.js  # Registry & config I/O
└── package.json        # Global command definition
```

## 🚀 Development

### Zero Dependencies
This tool uses only built-in Node.js modules and basic system commands (PowerShell for fast size calculation). This makes it extremely fast and lightweight.

### How it Works
1. **Registry**: All tracked projects are stored in `~/.nmh/registry.json`.
2. **Scan**: Recursively searches for `node_modules` up to a depth of 6 folders.
3. **Clean**: Deletes folders and updates the "Total Space Freed" counter in the registry.
4. **Auto-Track**: A shell hook (PowerShell) intercepts `npm install` and calls `nmh track` to keep the registry up-to-date without manual scanning.

## 🛠️ Installation (Local)

```bash
# Link the command globally
npm install -g .
```

## 📄 License
MIT
