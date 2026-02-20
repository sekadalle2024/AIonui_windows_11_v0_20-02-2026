#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Démarre le serveur Agent Audit Interne LangGraph

.DESCRIPTION
    Ce script compile et démarre le serveur Express pour l'agent d'audit interne.
    L'agent utilise LangGraph + Gemini 2.0 Flash + Validation Zod.

.EXAMPLE
    .\start-audit-agent.ps1
#>

Write-Host ""
Write-Host "Demarrage de l'Agent Audit Interne LangGraph" -ForegroundColor Cyan
Write-Host ("=" * 60) -ForegroundColor Cyan
Write-Host ""

# Verifier que Node.js est installe
try {
    $nodeVersion = node --version
    Write-Host "Node.js detecte: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Node.js n'est pas installe ou n'est pas dans le PATH" -ForegroundColor Red
    exit 1
}

# Verifier que les dependances sont installees
if (-not (Test-Path "node_modules")) {
    Write-Host "node_modules non trouve. Installation des dependances..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Echec de l'installation des dependances" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "Compilation du TypeScript..." -ForegroundColor Yellow

# Compiler le TypeScript
npx tsc --project src/agents/audit-interne/tsconfig.json

if ($LASTEXITCODE -ne 0) {
    Write-Host "Echec de la compilation TypeScript" -ForegroundColor Red
    exit 1
}

Write-Host "Compilation reussie" -ForegroundColor Green
Write-Host ""

# Copier les fichiers statiques
Write-Host "Copie des fichiers statiques..." -ForegroundColor Yellow
if (-not (Test-Path "dist/agents/audit-interne/public")) {
    New-Item -ItemType Directory -Path "dist/agents/audit-interne/public" -Force | Out-Null
}
Copy-Item "src/agents/audit-interne/public/*" "dist/agents/audit-interne/public/" -Recurse -Force
Write-Host "Fichiers copies" -ForegroundColor Green
Write-Host ""

Write-Host "Demarrage du serveur..." -ForegroundColor Cyan
Write-Host ""
Write-Host "Interface web: http://localhost:3456" -ForegroundColor Green
Write-Host "API endpoint: http://localhost:3456/api/audit/execute" -ForegroundColor Green
Write-Host "Health check: http://localhost:3456/api/health" -ForegroundColor Green
Write-Host ""
Write-Host "Appuyez sur Ctrl+C pour arreter le serveur" -ForegroundColor Yellow
Write-Host ""

# Demarrer le serveur
node dist/agents/audit-interne/audit-server.js
