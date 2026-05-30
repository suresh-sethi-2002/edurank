param(
  [string]$BackupRoot = "B:\edurank-backups"
)

$ErrorActionPreference = "Stop"

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$target = Join-Path $BackupRoot $timestamp
$dbPath = Join-Path (Get-Location) "prisma\dev.db"
$uploadsPath = Join-Path (Get-Location) "public\uploads"

New-Item -ItemType Directory -Force -Path $target | Out-Null

if (Test-Path $dbPath) {
  Copy-Item -LiteralPath $dbPath -Destination (Join-Path $target "dev.db") -Force
}

if (Test-Path $uploadsPath) {
  Copy-Item -LiteralPath $uploadsPath -Destination (Join-Path $target "uploads") -Recurse -Force
}

Write-Host "Backup created at $target"
