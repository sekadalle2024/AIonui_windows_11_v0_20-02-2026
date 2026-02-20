# Script complet pour demarrer AIONUI + Backends (Audit Interne + NotebookLM + n8n)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Demarrage complet: AIONUI + Backends" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Demarrer le backend Audit Interne en arriere-plan
Write-Host "1. Demarrage du backend Audit Interne..." -ForegroundColor Yellow
Write-Host "   URL: http://localhost:3456" -ForegroundColor Gray

$auditBackendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    .\scripts\start-audit-agent.ps1
}

Write-Host "   OK Backend Audit demarre (Job ID: $($auditBackendJob.Id))" -ForegroundColor Green
Write-Host ""

# Demarrer le backend NotebookLM en arriere-plan
Write-Host "2. Demarrage du backend NotebookLM..." -ForegroundColor Yellow
Write-Host "   URL: http://localhost:3457" -ForegroundColor Gray

$notebooklmBackendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    .\scripts\start-notebooklm-agent.ps1
}

Write-Host "   OK Backend NotebookLM demarre (Job ID: $($notebooklmBackendJob.Id))" -ForegroundColor Green
Write-Host ""

# Demarrer le backend n8n en arriere-plan
Write-Host "3. Demarrage du backend n8n..." -ForegroundColor Yellow
Write-Host "   URL: http://localhost:3458" -ForegroundColor Gray

$n8nBackendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    .\scripts\start-n8n-agent.ps1
}

Write-Host "   OK Backend n8n demarre (Job ID: $($n8nBackendJob.Id))" -ForegroundColor Green
Write-Host ""

# Attendre quelques secondes que les backends demarrent
Write-Host "4. Attente du demarrage des backends (10s)..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Verifier si les backends sont accessibles
Write-Host "   Verification Audit Backend..." -ForegroundColor Gray
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3456/health" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "   OK Audit Backend accessible" -ForegroundColor Green
}
catch {
    Write-Host "   ATTENTION Audit Backend pas encore accessible" -ForegroundColor Yellow
}

Write-Host "   Verification NotebookLM Backend..." -ForegroundColor Gray
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3457/health" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "   OK NotebookLM Backend accessible" -ForegroundColor Green
}
catch {
    Write-Host "   ATTENTION NotebookLM Backend pas encore accessible" -ForegroundColor Yellow
}

Write-Host "   Verification n8n Backend..." -ForegroundColor Gray
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3458/health" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "   OK n8n Backend accessible" -ForegroundColor Green
}
catch {
    Write-Host "   ATTENTION n8n Backend pas encore accessible" -ForegroundColor Yellow
}

Write-Host ""

# Demarrer AIONUI avec augmentation de memoire
Write-Host "5. Demarrage d'AIONUI..." -ForegroundColor Yellow
Write-Host "   Configuration: Memoire Node.js = 8GB" -ForegroundColor Gray
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Instructions:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Audit Interne:" -ForegroundColor White
Write-Host "  1. Selectionnez 'Audit Interne LangGraph'" -ForegroundColor Gray
Write-Host "  2. Envoyez votre requete d'audit" -ForegroundColor Gray
Write-Host ""
Write-Host "NotebookLM:" -ForegroundColor White
Write-Host "  1. Selectionnez 'LangGraph NotebookLM'" -ForegroundColor Gray
Write-Host "  2. Exemples: 'liste mes notebooks' | 'envoie la requete au notebook \"Framework Audit\" : \"programme de travail\"'" -ForegroundColor Gray
Write-Host ""
Write-Host "n8n Workflow:" -ForegroundColor White
Write-Host "  1. Selectionnez 'n8n Workflow'" -ForegroundColor Gray
Write-Host "  2. Exemple: 'Genere un programme de travail pour l'inventaire de caisse'" -ForegroundColor Gray
Write-Host ""
Write-Host "Pour arreter:" -ForegroundColor Yellow
Write-Host "- Fermez AIONUI normalement" -ForegroundColor Gray
Write-Host "- Les backends s'arreteront automatiquement" -ForegroundColor Gray
Write-Host ""

# Augmenter la memoire Node.js et demarrer AIONUI
$env:NODE_OPTIONS="--max-old-space-size=8192"

try {
    npm start
}
finally {
    # Arreter les backends quand AIONUI se ferme
    Write-Host ""
    Write-Host "Arret des backends..." -ForegroundColor Yellow
    
    Write-Host "  Arret Audit Backend..." -ForegroundColor Gray
    Stop-Job -Job $auditBackendJob -ErrorAction SilentlyContinue
    Remove-Job -Job $auditBackendJob -ErrorAction SilentlyContinue
    
    Write-Host "  Arret NotebookLM Backend..." -ForegroundColor Gray
    Stop-Job -Job $notebooklmBackendJob -ErrorAction SilentlyContinue
    Remove-Job -Job $notebooklmBackendJob -ErrorAction SilentlyContinue
    
    Write-Host "  Arret n8n Backend..." -ForegroundColor Gray
    Stop-Job -Job $n8nBackendJob -ErrorAction SilentlyContinue
    Remove-Job -Job $n8nBackendJob -ErrorAction SilentlyContinue
    
    Write-Host "OK Backends arretes" -ForegroundColor Green
}
