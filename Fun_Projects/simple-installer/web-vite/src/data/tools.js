export const tools = [
    {
        id: "python",
        name: "Python",
        description: "The programming language that lets you work quickly and integrate systems more effectively.",
        version: "3.11.0",
        icon: "🐍",
        category: "Languages",
        verified: true,
        commands: {
            win32: "winget install Python.Python.3.11 --silent",
            darwin: "brew install python@3.11",
            linux: "sudo apt-get install python3.11"
        }
    },
    {
        id: "git",
        name: "Git",
        description: "A free and open source distributed version control system designed to handle everything from small to very large projects.",
        version: "Latest",
        icon: "🌿",
        category: "DevOps",
        verified: true,
        commands: {
            win32: "winget install Git.Git --silent",
            darwin: "brew install git",
            linux: "sudo apt-get install git"
        }
    },
    {
        id: "vscode",
        name: "Visual Studio Code",
        description: "Code editing. Redefined. Free. Built on open source. Runs everywhere.",
        version: "Stable",
        icon: "📝",
        category: "Editors",
        verified: true,
        commands: {
            win32: "winget install Microsoft.VisualStudioCode --silent",
            darwin: "brew install --cask visual-studio-code",
            linux: "sudo snap install --classic code"
        }
    },
    {
        id: "nodejs",
        name: "Node.js (LTS)",
        description: "JavaScript runtime built on Chrome's V8 JavaScript engine.",
        version: "20.x",
        icon: "📦",
        category: "Runtimes",
        verified: true,
        commands: {
            win32: "winget install OpenJS.NodeJS.LTS --silent",
            darwin: "brew install node@20",
            linux: "curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs"
        }
    },
    {
        id: "docker",
        name: "Docker Desktop",
        description: "Collaborative application development platform.",
        version: "Latest",
        icon: "🐳",
        category: "DevOps",
        verified: true,
        commands: {
            win32: "winget install Docker.DockerDesktop",
            darwin: "brew install --cask docker",
            linux: "sudo apt-get install docker-ce"
        }
    },
    {
        id: "neovim",
        name: "Neovim",
        description: "Hyperextensible Vim-based text editor.",
        version: "Latest",
        icon: "⌨️",
        category: "Editors",
        verified: false,
        commands: {
            win32: "winget install Neovim.Neovim",
            darwin: "brew install neovim",
            linux: "sudo apt-get install neovim"
        }
    }
];
