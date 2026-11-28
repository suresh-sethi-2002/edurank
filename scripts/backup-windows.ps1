param(
  [string]$BackupRoot = "B:\edurank-backups"
)

$ErrorActionPreference = "Stop"

if (-not $env:PGDATABASE -or -not $env:PGUSER) {
  throw "Set PGDATABASE and PGUSER for the PostgreSQL backup."
}
$pgDump = Get-Command pg_dump -CommandType Application
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$target = Join-Path $BackupRoot $timestamp
$uploadsPath = Join-Path $PSScriptRoot "..\public\uploads"

New-Item -ItemType Directory -Path $target | Out-Null

& $pgDump.Source --no-password --format=custom --file (Join-Path $target "edurank.dump")
if ($LASTEXITCODE -ne 0) {
  throw "PostgreSQL backup failed with exit code $LASTEXITCODE. Discard the incomplete backup at $target."
}

if (Test-Path $uploadsPath) {
  Copy-Item -LiteralPath $uploadsPath -Destination (Join-Path $target "uploads") -Recurse -Force
}

Write-Host "Backup created at $target"
