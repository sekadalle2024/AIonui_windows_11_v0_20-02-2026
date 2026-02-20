# Script de configuration du serveur MCP pour l'agent Audit Interne

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Configuration MCP - Agent Audit Interne" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Vérifier si le serveur LangGraph est démarré
Write-Host "1. Vérification du serveur LangGraph..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3456" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "   OK - Serveur LangGraph actif" -ForegroundColor Green
} catch {
    Write-Host "   ERREUR - Serveur non accessible" -ForegroundColor Red
    Write-Host "   Demarrez-le avec: .\scripts\start-audit-agent.ps1" -ForegroundColor Yellow
}

# Vérifier la configuration MCP
Write-Host ""
Write-Host "2. Configuration MCP..." -ForegroundColor Yellow

$mcpConfigPath = ".kiro/settings/mcp.json"
$mcpAuditConfigPath = ".kiro/settings/mcp-audit-interne.json"

if (Test-Path $mcpAuditConfigPath) {
    Write-Host "   OK - Configuration trouvee" -ForegroundColor Green
    
    if (-not (Test-Path $mcpConfigPath)) {
        Write-Host "   Creation de la configuration principale..." -ForegroundColor Yellow
        Copy-Item $mcpAuditConfigPath $mcpConfigPath
        Write-Host "   OK - Configuration creee" -ForegroundColor Green
    } else {
        Write-Host "   Configuration principale existe deja" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ERREUR - Configuration non trouvee" -ForegroundColor Red
}

# Vérifier les dépendances
Write-Host ""
Write-Host "3. Verification des dependances..." -ForegroundColor Yellow

# Node.js
$nodeVersion = node --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   OK - Node.js: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "   ERREUR - Node.js non installe" -ForegroundColor Red
}

# MCP SDK
$packageJsonPath = "package.json"
if (Test-Path $packageJsonPath) {
    $content = Get-Content $packageJsonPath -Raw
    if ($content -match '@modelcontextprotocol/sdk') {
        Write-Host "   OK - MCP SDK installe" -ForegroundColor Green
    } else {
        Write-Host "   ERREUR - MCP SDK non installe" -ForegroundColor Red
    }
}

# Instructions finales
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Prochaines etapes:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Redemarrer AIONUI pour charger le serveur MCP" -ForegroundColor White
Write-Host ""
Write-Host "2. Selectionner l'agent 'Audit Interne LangGraph'" -ForegroundColor White
Write-Host ""
Write-Host "3. Envoyer une requete d'audit:" -ForegroundColor White
Write-Host "   [Command] = Programme de travail" -ForegroundColor Gray
Write-Host "   [Processus] = inventaire de caisse" -ForegroundColor Gray
Write-Host "   [Modele] : Point de controle, Risque" -ForegroundColor Gray
Write-Host "   [Nb de lignes] = 20" -ForegroundColor Gray
Write-Host ""
