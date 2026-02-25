param (
    [Parameter(Mandatory=$true, HelpMessage="The name of the skill folder to install (e.g., personal-finance)")]
    [string]$SkillName
)

$source = Join-Path -Path $PSScriptRoot -ChildPath $SkillName
$targetDir = Join-Path -Path $env:USERPROFILE -ChildPath ".openclaw\skills"
$target = Join-Path -Path $targetDir -ChildPath $SkillName

if (-not (Test-Path -Path $source)) {
    Write-Host "Error: Skill folder '$SkillName' not found in the current directory." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path -Path $targetDir)) {
    Write-Host "Creating OpenClaw skills directory at $targetDir..."
    New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
}

if (Test-Path -Path $target) {
    Write-Host "Skill '$SkillName' is already installed at $target. Overwriting..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force -Path $target
}

Write-Host "Installing skill '$SkillName' to $targetDir..."
Copy-Item -Recurse -Force -Path $source -Destination $targetDir

$packageJsonPath = Join-Path -Path $target -ChildPath "package.json"
if (Test-Path -Path $packageJsonPath) {
    Write-Host "Found package.json in skill '$SkillName'. Installing dependencies..." -ForegroundColor Cyan
    Set-Location -Path $target
    npm install
    # Return to the original directory (PSScriptRoot usually)
    Set-Location -Path $PSScriptRoot
}

Write-Host "Skill '$SkillName' installed successfully!" -ForegroundColor Green
Write-Host "Restart your OpenClaw agent for the new skill to take effect." -ForegroundColor Cyan
