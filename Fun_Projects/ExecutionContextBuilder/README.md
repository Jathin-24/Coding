# Execution Context Builder

A comprehensive PowerShell tool for collecting detailed system information and generating execution context JSON files. This tool provides extensive insights into your Windows system's current state, including hardware, software, network, and runtime information.

## Features

- **System Information**: Hardware details, BIOS info, memory, and storage
- **Operating System**: Version, build, hotfixes, and uptime information
- **Network Configuration**: Network adapters, IP addresses, and connectivity status
- **Shell Environment**: PowerShell version and configuration details
- **Directory Analysis**: Current directory contents and file statistics
- **Environment Variables**: System and user environment variables
- **Process Information**: Running processes and memory usage
- **Service Status**: Windows services and their states
- **Installed Software**: Sample of installed applications

## Usage

### Basic Usage
```powershell
.\Get-ExecutionContext.ps1
```

This generates a basic `execution_context.json` file with core system information.

### Advanced Usage

#### Include All Details
```powershell
.\Get-ExecutionContext.ps1 -Detailed
```

#### Selective Information Gathering
```powershell
# Include environment variables
.\Get-ExecutionContext.ps1 -IncludeEnvironmentVariables

# Include running processes
.\Get-ExecutionContext.ps1 -IncludeRunningProcesses

# Include Windows services
.\Get-ExecutionContext.ps1 -IncludeServices

# Include installed software sample
.\Get-ExecutionContext.ps1 -IncludeInstalledSoftware

# Combine multiple options
.\Get-ExecutionContext.ps1 -IncludeEnvironmentVariables -IncludeRunningProcesses -OutputPath "my_context.json"
```

#### Custom Output Path
```powershell
.\Get-ExecutionContext.ps1 -OutputPath "C:\Reports\system_context.json" -Detailed
```

### Parameters

- **`-OutputPath`**: Specify the output file path (default: "execution_context.json")
- **`-IncludeEnvironmentVariables`**: Include environment variables in the output
- **`-IncludeInstalledSoftware`**: Include a sample of installed programs
- **`-IncludeRunningProcesses`**: Include running process information
- **`-IncludeServices`**: Include Windows services information
- **`-Detailed`**: Include all optional information (equivalent to all Include switches)

## Sample Output Structure

```json
{
  "execution_context": {
    "metadata": {
      "generated_at": "2025-08-13T15:00:12Z",
      "generator": "ExecutionContextBuilder v1.0",
      "hostname": "DESKTOP-XYZ",
      "username": "user"
    },
    "directory_state": {
      "current_directory": "C:\\Users\\user\\Documents",
      "total_items": 15,
      "directories": {...},
      "files": {...}
    },
    "operating_system": {
      "name": "Microsoft Windows 10 Pro",
      "version": "10.0.19045",
      "build_number": "19045",
      "architecture": "64-bit",
      "uptime": {...}
    },
    "system_info": {
      "hardware": {...},
      "bios": {...},
      "memory": [...],
      "storage": [...]
    },
    "network": {
      "computer_name": "DESKTOP-XYZ",
      "adapters": [...]
    },
    "shell": {
      "powershell": {
        "version": "5.1.19041.6157",
        "edition": "Desktop"
      }
    }
  }
}
```

## Use Cases

- **System Auditing**: Generate comprehensive system reports
- **Development Environment Documentation**: Document development machine configurations
- **Troubleshooting**: Collect system state for debugging
- **Compliance Reporting**: Generate system information for compliance requirements
- **Infrastructure Monitoring**: Regular system state snapshots
- **Migration Planning**: Document current system before migrations

## Requirements

- Windows PowerShell 5.1 or later
- PowerShell execution policy allowing script execution
- Administrative privileges (recommended for complete hardware information)

## Installation

1. Clone or download the project files
2. Set execution policy if needed:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```
3. Run the script from the project directory

## Output File Details

The generated JSON file contains nested objects with detailed system information:

- **Metadata**: Generation timestamp, hostname, username
- **Directory State**: Current directory analysis and file statistics
- **Operating System**: Detailed OS information including hotfixes
- **System Info**: Hardware specifications, BIOS details, memory, and storage
- **Network**: Network adapter configurations and connectivity
- **Shell**: PowerShell environment details
- **Environment** (optional): Environment variables and PATH entries
- **Processes** (optional): Running processes and resource usage
- **Services** (optional): Windows services status
- **Software** (optional): Sample of installed applications

## Security Considerations

- Environment variables may contain sensitive information
- Process information reveals running applications
- Consider data sensitivity before sharing generated JSON files
- Use appropriate file permissions for output files

## Version History

- **v1.0**: Initial release with comprehensive system information collection

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve the tool.

## License

This project is provided as-is for educational and administrative purposes.
