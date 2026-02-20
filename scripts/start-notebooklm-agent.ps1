# Start NotebookLM Backend Server
# Port: 3457

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  NotebookLM Backend Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Node.js is not installed" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if TypeScript is available
if (-not (Get-Command npx -ErrorAction SilentlyContinue)) {
    Write-Host "Error: npx is not available" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting NotebookLM Backend..." -ForegroundColor Green
Write-Host "Port: 3457" -ForegroundColor White
Write-Host ""

# Run the server with ts-node
npx ts-node src/agents/notebooklm/notebooklm-server.ts
