# Script complet pour demarrer AIONUI + Backend Audit Interne

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Demarrage complet: AIONUI + Audit Backend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Demarrer le backend Audit Interne en arriere-plan
Write-Host "1. Demarrage du backend Audit Interne..." -ForegroundColor Yellow
Write-Host "   URL: http://localhost:3456" -ForegroundColor Gray

$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    .\scripts\start-audit-agent.ps1
}

Write-Host "   OK Backend demarre (Job ID: $($backendJob.Id))" -ForegroundColor Green
Write-Host ""

# Attendre quelques secondes que le backend demarre
Write-Host "2. Attente du demarrage du backend (10s)..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Verifier si le backend est accessible
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3456" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "   OK Backend accessible" -ForegroundColor Green
}
catch {
    Write-Host "   ATTENTION Backend pas encore accessible (demarrage en cours)" -ForegroundColor Yellow
}

Write-Host ""

# Demarrer AIONUI avec augmentation de memoire
Write-Host "3. Demarrage d'AIONUI..." -ForegroundColor Yellow
Write-Host "   Configuration: Memoire Node.js = 8GB" -ForegroundColor Gray
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Instructions:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "1. Selectionnez 'Audit Interne LangGraph'" -ForegroundColor White
Write-Host "2. Envoyez votre requete d'audit" -ForegroundColor White
Write-Host "3. Les tableaux s'afficheront directement" -ForegroundColor White
Write-Host ""
Write-Host "Pour arreter:" -ForegroundColor Yellow
Write-Host "- Fermez AIONUI normalement" -ForegroundColor Gray
Write-Host "- Le backend s'arretera automatiquement" -ForegroundColor Gray
Write-Host ""

# Augmenter la memoire Node.js et demarrer AIONUI
$env:NODE_OPTIONS="--max-old-space-size=8192"

try {
    npm start
}
finally {
    # Arreter le backend quand AIONUI se ferme
    Write-Host ""
    Write-Host "Arret du backend Audit Interne..." -ForegroundColor Yellow
    Stop-Job -Job $backendJob -ErrorAction SilentlyContinue
    Remove-Job -Job $backendJob -ErrorAction SilentlyContinue
    Write-Host "OK Backend arrete" -ForegroundColor Green
}
