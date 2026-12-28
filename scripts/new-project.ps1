# Creates a new production project folder with the standard layout inside
# one of the YGS_ALLOWED_ROOTS directories, and seeds production-checklist.md.
# Usage: .\new-project.ps1 -Root "C:\Users\naved\Videos\ygs-projects" -Name "my-video"
param(
    [Parameter(Mandatory = $true)][string]$Root,
    [Parameter(Mandatory = $true)][string]$Name
)

$ErrorActionPreference = "Stop"
$project = Join-Path $Root $Name
if (Test-Path $project) { throw "Project already exists: $project" }

foreach ($d in @("", "assets", "audio", "renders", ".ygs")) {
    New-Item -ItemType Directory -Force -Path (Join-Path $project $d) | Out-Null
}

$checklist = Join-Path $project "production-checklist.md"
Copy-Item -Path (Join-Path $PSScriptRoot "..\templates\production-checklist.md") -Destination $checklist

Write-Output "Created project: $project"
Write-Output "Next: run /find-topics or /script with this project as context."
