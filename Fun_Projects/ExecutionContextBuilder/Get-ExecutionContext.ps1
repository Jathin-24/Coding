# Get-ExecutionContext.ps1
# Comprehensive system information collector for detailed execution contexts

[CmdletBinding()]
param(
    [string]$OutputPath = "execution_context.json",
    [switch]$IncludeEnvironmentVariables,
    [switch]$IncludeInstalledSoftware,
    [switch]$IncludeRunningProcesses,
    [switch]$IncludeServices,
    [switch]$Detailed
)

function Get-SystemInformation {
    Write-Host "Gathering system information..." -ForegroundColor Green
    
    try {
        $computerInfo = Get-ComputerInfo
        return @{
            hardware = @{
                manufacturer = $computerInfo.CsManufacturer
                model = $computerInfo.CsModel
                system_type = $computerInfo.CsSystemType
                total_physical_memory = $computerInfo.CsTotalPhysicalMemory
                processors = $computerInfo.CsProcessors | ForEach-Object {
                    @{
                        name = $_.Name
                        manufacturer = $_.Manufacturer
                        architecture = $_.Architecture
                        cores = $_.NumberOfCores
                        logical_processors = $_.NumberOfLogicalProcessors
                        max_clock_speed = $_.MaxClockSpeed
                        current_clock_speed = $_.CurrentClockSpeed
                    }
                }
            }
            bios = @{
                manufacturer = $computerInfo.BiosManufacturer
                version = $computerInfo.BiosVersion
                release_date = $computerInfo.BiosReleaseDate
                serial_number = $computerInfo.BiosSeralNumber
            }
            memory = Get-WmiObject -Class Win32_PhysicalMemory | ForEach-Object {
                @{
                    capacity_gb = [math]::Round($_.Capacity / 1GB, 2)
                    speed_mhz = $_.Speed
                    manufacturer = $_.Manufacturer
                    part_number = $_.PartNumber.Trim()
                    form_factor = switch ($_.FormFactor) {
                        8 { "DIMM" }
                        12 { "SO-DIMM" }
                        default { "Unknown" }
                    }
                }
            }
            storage = Get-WmiObject -Class Win32_LogicalDisk | ForEach-Object {
                @{
                    device_id = $_.DeviceID
                    file_system = $_.FileSystem
                    size_gb = if ($_.Size) { [math]::Round($_.Size / 1GB, 2) } else { 0 }
                    free_space_gb = if ($_.FreeSpace) { [math]::Round($_.FreeSpace / 1GB, 2) } else { 0 }
                    used_space_gb = if ($_.Size -and $_.FreeSpace) { [math]::Round(($_.Size - $_.FreeSpace) / 1GB, 2) } else { 0 }
                }
            }
        }
    }
    catch {
        Write-Warning "Error gathering system information: $($_.Exception.Message)"
        return @{}
    }
}

function Get-OperatingSystemInfo {
    Write-Host "Gathering operating system information..." -ForegroundColor Green
    
    try {
        $computerInfo = Get-ComputerInfo
        return @{
            name = $computerInfo.OsName
            version = $computerInfo.OsVersion
            build_number = $computerInfo.OsBuildNumber
            architecture = $computerInfo.OsArchitecture
            language = $computerInfo.OsLanguage
            install_date = $computerInfo.OsInstallDate
            last_boot_time = $computerInfo.OsLastBootUpTime
            uptime = @{
                days = $computerInfo.OsUptime.Days
                hours = $computerInfo.OsUptime.Hours
                minutes = $computerInfo.OsUptime.Minutes
                total_hours = [math]::Round($computerInfo.OsUptime.TotalHours, 2)
            }
            hotfixes = $computerInfo.OsHotFixes | ForEach-Object {
                @{
                    id = $_.HotFixID
                    description = $_.Description
                    installed_date = $_.InstalledOn
                }
            } | Select-Object -First 10
        }
    }
    catch {
        Write-Warning "Error gathering OS information: $($_.Exception.Message)"
        return @{}
    }
}

function Get-NetworkInformation {
    Write-Host "Gathering network information..." -ForegroundColor Green
    
    try {
        $computerInfo = Get-ComputerInfo
        return @{
            computer_name = $env:COMPUTERNAME
            domain = $computerInfo.CsDomain
            workgroup = $computerInfo.CsWorkgroup
            adapters = $computerInfo.CsNetworkAdapters | ForEach-Object {
                @{
                    description = $_.Description
                    connection_id = $_.ConnectionID
                    dhcp_enabled = $_.DHCPEnabled
                    dhcp_server = $_.DHCPServer
                    connection_status = switch ($_.ConnectionStatus) {
                        0 { "Disconnected" }
                        1 { "Connecting" }
                        2 { "Connected" }
                        3 { "Disconnecting" }
                        4 { "Hardware not present" }
                        5 { "Hardware disabled" }
                        6 { "Hardware malfunction" }
                        7 { "Media disconnected" }
                        8 { "Authenticating" }
                        9 { "Authentication succeeded" }
                        10 { "Authentication failed" }
                        11 { "Invalid address" }
                        12 { "Credentials required" }
                        default { "Unknown ($($_.ConnectionStatus))" }
                    }
                    ip_addresses = $_.IPAddresses
                }
            }
        }
    }
    catch {
        Write-Warning "Error gathering network information: $($_.Exception.Message)"
        return @{}
    }
}

function Get-ShellInformation {
    Write-Host "Gathering shell information..." -ForegroundColor Green
    
    try {
        return @{
            powershell = @{
                version = $PSVersionTable.PSVersion.ToString()
                edition = $PSVersionTable.PSEdition
                build_version = $PSVersionTable.BuildVersion.ToString()
                clr_version = $PSVersionTable.CLRVersion.ToString()
                compatible_versions = $PSVersionTable.PSCompatibleVersions | ForEach-Object { $_.ToString() }
            }
            execution_policy = Get-ExecutionPolicy
            modules_path = $env:PSModulePath -split ';'
            current_location = Get-Location | Select-Object -ExpandProperty Path
        }
    }
    catch {
        Write-Warning "Error gathering shell information: $($_.Exception.Message)"
        return @{}
    }
}

function Get-DirectoryState {
    param([string]$Path = (Get-Location))
    
    Write-Host "Analyzing directory state..." -ForegroundColor Green
    
    try {
        $items = Get-ChildItem -Path $Path -Force -ErrorAction SilentlyContinue
        $directories = $items | Where-Object { $_.PSIsContainer }
        $files = $items | Where-Object { -not $_.PSIsContainer }
        
        return @{
            current_directory = $Path
            total_items = $items.Count
            directories = @{
                count = $directories.Count
                names = $directories.Name | Select-Object -First 20
            }
            files = @{
                count = $files.Count
                by_extension = $files | Group-Object Extension | ForEach-Object {
                    @{
                        extension = if ($_.Name) { $_.Name } else { "no_extension" }
                        count = $_.Count
                    }
                } | Sort-Object count -Descending | Select-Object -First 10
                largest_files = $files | Sort-Object Length -Descending | Select-Object -First 5 | ForEach-Object {
                    @{
                        name = $_.Name
                        size_mb = [math]::Round($_.Length / 1MB, 2)
                    }
                }
            }
        }
    }
    catch {
        Write-Warning "Error analyzing directory state: $($_.Exception.Message)"
        return @{
            current_directory = $Path
            error = "Unable to analyze directory"
        }
    }
}

function Get-EnvironmentInformation {
    Write-Host "Gathering environment information..." -ForegroundColor Green
    
    try {
        return @{
            variables = Get-ChildItem env: | ForEach-Object {
                @{
                    name = $_.Name
                    value = $_.Value
                }
            }
            path_entries = $env:Path -split ';' | Where-Object { $_ -ne "" }
            user_profile = $env:USERPROFILE
            temp_directory = $env:TEMP
        }
    }
    catch {
        Write-Warning "Error gathering environment information: $($_.Exception.Message)"
        return @{}
    }
}

function Get-ProcessInformation {
    Write-Host "Gathering process information..." -ForegroundColor Green
    
    try {
        $processes = Get-Process | Sort-Object WorkingSet -Descending
        return @{
            total_count = $processes.Count
            top_memory_consumers = $processes | Select-Object -First 10 | ForEach-Object {
                @{
                    name = $_.ProcessName
                    id = $_.Id
                    memory_mb = [math]::Round($_.WorkingSet / 1MB, 2)
                    cpu_time = $_.TotalProcessorTime.ToString()
                }
            }
        }
    }
    catch {
        Write-Warning "Error gathering process information: $($_.Exception.Message)"
        return @{}
    }
}

function Get-ServiceInformation {
    Write-Host "Gathering service information..." -ForegroundColor Green
    
    try {
        $services = Get-Service
        $running = $services | Where-Object { $_.Status -eq 'Running' }
        $stopped = $services | Where-Object { $_.Status -eq 'Stopped' }
        
        return @{
            total_count = $services.Count
            running_count = $running.Count
            stopped_count = $stopped.Count
            critical_running = $running | Where-Object { 
                $_.Name -match "(Windows|System|Security|Network)" 
            } | Select-Object -First 10 | ForEach-Object {
                @{
                    name = $_.Name
                    display_name = $_.DisplayName
                    status = $_.Status.ToString()
                }
            }
        }
    }
    catch {
        Write-Warning "Error gathering service information: $($_.Exception.Message)"
        return @{}
    }
}

function Get-InstalledSoftware {
    Write-Host "Gathering installed software information..." -ForegroundColor Green
    
    try {
        $software = Get-ItemProperty HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\* |
                   Where-Object { $_.DisplayName } |
                   Sort-Object DisplayName |
                   Select-Object -First 20
        
        return @{
            sample_installed_programs = $software | ForEach-Object {
                @{
                    name = $_.DisplayName
                    version = $_.DisplayVersion
                    publisher = $_.Publisher
                    install_date = $_.InstallDate
                }
            }
        }
    }
    catch {
        Write-Warning "Error gathering software information: $($_.Exception.Message)"
        return @{}
    }
}

# Main execution
Write-Host "=== Execution Context Builder ===" -ForegroundColor Cyan
Write-Host "Collecting comprehensive system information..." -ForegroundColor Yellow

$context = @{
    execution_context = @{
        metadata = @{
            generated_at = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
            generator = "ExecutionContextBuilder v1.0"
            hostname = $env:COMPUTERNAME
            username = $env:USERNAME
        }
        directory_state = Get-DirectoryState
        operating_system = Get-OperatingSystemInfo
        system_info = Get-SystemInformation
        network = Get-NetworkInformation
        shell = Get-ShellInformation
    }
}

# Add optional components based on parameters
if ($IncludeEnvironmentVariables -or $Detailed) {
    Write-Host "Including environment variables..." -ForegroundColor Green
    $context.execution_context.environment = Get-EnvironmentInformation
}

if ($IncludeRunningProcesses -or $Detailed) {
    Write-Host "Including process information..." -ForegroundColor Green
    $context.execution_context.processes = Get-ProcessInformation
}

if ($IncludeServices -or $Detailed) {
    Write-Host "Including service information..." -ForegroundColor Green
    $context.execution_context.services = Get-ServiceInformation
}

if ($IncludeInstalledSoftware -or $Detailed) {
    Write-Host "Including installed software..." -ForegroundColor Green
    $context.execution_context.software = Get-InstalledSoftware
}

# Export to JSON
Write-Host "Exporting to JSON..." -ForegroundColor Green
try {
    $jsonOutput = $context | ConvertTo-Json -Depth 10
    $jsonOutput | Out-File -FilePath $OutputPath -Encoding UTF8
    Write-Host "Execution context saved to: $OutputPath" -ForegroundColor Green
    
    # Display summary
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "Generated at: $($context.execution_context.metadata.generated_at)" -ForegroundColor White
    Write-Host "Output file: $OutputPath" -ForegroundColor White
    Write-Host "File size: $([math]::Round((Get-Item $OutputPath).Length / 1KB, 2)) KB" -ForegroundColor White
}
catch {
    Write-Error "Failed to export JSON: $($_.Exception.Message)"
}
