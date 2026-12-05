# Analyze-ExecutionContext.ps1
# Example script showing how to analyze the generated execution context data

[CmdletBinding()]
param(
    [string]$ContextFile = "execution_context.json"
)

function Analyze-SystemHealth {
    param($context)
    
    Write-Host "=== System Health Analysis ===" -ForegroundColor Cyan
    
    # Memory Analysis
    if ($context.execution_context.system_info.memory) {
        $totalMemoryGB = ($context.execution_context.system_info.memory | Measure-Object capacity_gb -Sum).Sum
        Write-Host "Total Physical Memory: $totalMemoryGB GB" -ForegroundColor Green
        
        if ($totalMemoryGB -lt 8) {
            Write-Warning "Low memory detected: Consider upgrading to 8GB or more"
        }
    }
    
    # Storage Analysis
    if ($context.execution_context.system_info.storage) {
        foreach ($disk in $context.execution_context.system_info.storage) {
            $usagePercent = if ($disk.size_gb -gt 0) { 
                [math]::Round(($disk.used_space_gb / $disk.size_gb) * 100, 1) 
            } else { 0 }
            
            Write-Host "Disk $($disk.device_id): $usagePercent% used ($($disk.used_space_gb)GB/$($disk.size_gb)GB)" -ForegroundColor $(
                if ($usagePercent -gt 90) { "Red" }
                elseif ($usagePercent -gt 80) { "Yellow" }
                else { "Green" }
            )
        }
    }
    
    # System Uptime
    if ($context.execution_context.operating_system.uptime) {
        $uptime = $context.execution_context.operating_system.uptime
        Write-Host "System Uptime: $($uptime.days) days, $($uptime.hours) hours, $($uptime.minutes) minutes" -ForegroundColor Green
        
        if ($uptime.days -gt 30) {
            Write-Warning "System has been running for over 30 days. Consider restarting to apply updates."
        }
    }
}

function Analyze-Security {
    param($context)
    
    Write-Host "`n=== Security Analysis ===" -ForegroundColor Cyan
    
    # OS Version Check
    if ($context.execution_context.operating_system.build_number) {
        $buildNumber = [int]$context.execution_context.operating_system.build_number
        Write-Host "Windows Build: $buildNumber" -ForegroundColor Green
        
        if ($buildNumber -lt 19041) {
            Write-Warning "Outdated Windows version detected. Consider upgrading for security."
        }
    }
    
    # Recent Security Updates
    if ($context.execution_context.operating_system.hotfixes) {
        $securityUpdates = $context.execution_context.operating_system.hotfixes | Where-Object { $_.description -eq "Security Update" }
        Write-Host "Recent Security Updates: $($securityUpdates.Count)" -ForegroundColor Green
        
        foreach ($update in $securityUpdates | Select-Object -First 3) {
            Write-Host "  - $($update.id): $($update.installed_date)" -ForegroundColor White
        }
    }
    
    # PowerShell Version
    if ($context.execution_context.shell.powershell.version) {
        $psVersion = $context.execution_context.shell.powershell.version
        Write-Host "PowerShell Version: $psVersion" -ForegroundColor Green
        
        if ($psVersion -like "5.1*") {
            Write-Host "  Note: Consider upgrading to PowerShell 7+ for latest features" -ForegroundColor Yellow
        }
    }
}

function Analyze-Development {
    param($context)
    
    Write-Host "`n=== Development Environment Analysis ===" -ForegroundColor Cyan
    
    # Check for development indicators in PATH
    if ($context.execution_context.environment.path_entries) {
        $devTools = @("git", "node", "python", "java", "docker", "mongoDB", "gradle")
        $foundTools = @()
        
        foreach ($tool in $devTools) {
            $found = $context.execution_context.environment.path_entries | Where-Object { $_ -like "*$tool*" }
            if ($found) {
                $foundTools += $tool
            }
        }
        
        if ($foundTools.Count -gt 0) {
            Write-Host "Development Tools Detected: $($foundTools -join ', ')" -ForegroundColor Green
        } else {
            Write-Host "No common development tools detected in PATH" -ForegroundColor Yellow
        }
    }
    
    # Check directory for project indicators
    if ($context.execution_context.directory_state.files.by_extension) {
        $projectFiles = $context.execution_context.directory_state.files.by_extension | Where-Object {
            $_.extension -in @(".py", ".js", ".ts", ".java", ".cs", ".cpp", ".go", ".rs", ".php")
        }
        
        if ($projectFiles) {
            Write-Host "Code Files Found:" -ForegroundColor Green
            foreach ($file in $projectFiles) {
                Write-Host "  $($file.extension): $($file.count) files" -ForegroundColor White
            }
        }
    }
}

function Generate-Report {
    param($context)
    
    Write-Host "`n=== System Summary Report ===" -ForegroundColor Cyan
    
    $metadata = $context.execution_context.metadata
    $system = $context.execution_context.system_info.hardware
    $os = $context.execution_context.operating_system
    
    Write-Host "Computer: $($metadata.hostname) ($($metadata.username))" -ForegroundColor White
    Write-Host "Generated: $($metadata.generated_at)" -ForegroundColor White
    Write-Host "OS: $($os.name) $($os.version)" -ForegroundColor White
    
    if ($system) {
        Write-Host "Hardware: $($system.manufacturer) $($system.model)" -ForegroundColor White
        if ($system.processors -and $system.processors.Count -gt 0) {
            $cpu = $system.processors[0]
            Write-Host "CPU: $($cpu.name) ($($cpu.cores) cores)" -ForegroundColor White
        }
    }
    
    if ($context.execution_context.network.adapters) {
        $connectedAdapters = $context.execution_context.network.adapters | Where-Object { $_.ip_addresses -and $_.ip_addresses.Count -gt 0 }
        Write-Host "Network: $($connectedAdapters.Count) active adapters" -ForegroundColor White
    }
}

# Main execution
if (-not (Test-Path $ContextFile)) {
    Write-Error "Context file not found: $ContextFile"
    Write-Host "Run Get-ExecutionContext.ps1 first to generate the context file." -ForegroundColor Yellow
    exit 1
}

try {
    Write-Host "Loading execution context from: $ContextFile" -ForegroundColor Green
    $contextData = Get-Content $ContextFile -Raw | ConvertFrom-Json
    
    Generate-Report $contextData
    Analyze-SystemHealth $contextData
    Analyze-Security $contextData
    
    # Only analyze development environment if optional data is available
    if ($contextData.execution_context.environment) {
        Analyze-Development $contextData
    }
    
    Write-Host "`nAnalysis complete!" -ForegroundColor Green
}
catch {
    Write-Error "Error analyzing context file: $($_.Exception.Message)"
}
