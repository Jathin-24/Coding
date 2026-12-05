function Set-LocationWithTut {
    param([string]$Path)
    
    # 1. Faster CD
    if ($Path) { Microsoft.PowerShell.Management\Set-Location $Path } 
    else { Microsoft.PowerShell.Management\Set-Location ~ }
    
    # 2. High-speed JSON Check (Native)
    if (Test-Path ".tutorial.json" -PathType Leaf) {
        try {
            $data = Get-Content ".tutorial.json" -Raw | ConvertFrom-Json
            $tuts = if ($data.tutorials) { $data.tutorials } else { @($data) }
            
            if ($tuts.Count -gt 0) {
                Write-Host "`n📚 $($tuts.Count) Tutorial(s) linked:" -ForegroundColor Cyan
                foreach ($t in $tuts) {
                    $icon = if ($t.type -eq 'youtube') { "🎬" } else { "📖" }
                    Write-Host "   $icon $($t.name)" -ForegroundColor White -NoNewline
                    Write-Host " (tg)" -ForegroundColor Gray
                }
                Write-Host "" # Empty line
            }
        } catch { }
    }
}
Set-Alias -Name cd -Value Set-LocationWithTut -Option AllScope -Force

# Shortcuts
function Start-TutGo { tut go }; Set-Alias -Name tg -Value Start-TutGo -Option AllScope -Force
function Get-TutInfo { tut info }; Set-Alias -Name ti -Value Get-TutInfo -Option AllScope -Force
function Get-TutList { tut list }; Set-Alias -Name tl -Value Get-TutList -Option AllScope -Force
function Add-TutLink { tut add }; Set-Alias -Name ta -Value Add-TutLink -Option AllScope -Force
function Set-TutShell { tut shell }; Set-Alias -Name ts -Value Set-TutShell -Option AllScope -Force

Write-Host "🚀 TUT Shell Integration Active (tg, ti, tl, ta)" -ForegroundColor Cyan
Write-Host "   Type 'tut shell --uninstall' to remove this integration." -ForegroundColor Gray