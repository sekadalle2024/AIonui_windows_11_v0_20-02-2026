#!/usr/bin/env pwsh
# Script de démarrage du serveur de chat NotebookLM

Write-Host ""
Write-Host "🚀 NotebookLM Chat Server - Démarrage" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""

# Vérifier que Node.js est installé
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js détecté: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js n'est pas installé ou n'est pas dans le PATH" -ForegroundColor Red
    Write-Host "   Installez Node.js depuis: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Vérifier que TypeScript est disponible
try {
    $tsNodeVersion = npx ts-node --version
    Write-Host "✅ ts-node disponible" -ForegroundColor Green
} catch {
    Write-Host "⚠️  ts-node non trouvé, installation en cours..." -ForegroundColor Yellow
    npm install -g ts-node typescript
}

# Vérifier l'authentification NotebookLM
Write-Host ""
Write-Host "🔐 Vérification de l'authentification NotebookLM..." -ForegroundColor Cyan

$env:PATH = "$env:PATH;C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
$env:PYTHONIOENCODING = "utf-8"

try {
    $authCheck = nlm login --check 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Authentification NotebookLM OK" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Authentification NotebookLM requise" -ForegroundColor Yellow
        Write-Host "   Exécutez: nlm login" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Impossible de vérifier l'authentification" -ForegroundColor Yellow
    Write-Host "   Assurez-vous que la CLI NotebookLM est installée" -ForegroundColor Yellow
}

# Vérifier si le port 3030 est disponible
Write-Host ""
Write-Host "🔍 Vérification du port 3030..." -ForegroundColor Cyan

$portInUse = Get-NetTCPConnection -LocalPort 3030 -ErrorAction SilentlyContinue

if ($portInUse) {
    Write-Host "⚠️  Le port 3030 est déjà utilisé" -ForegroundColor Yellow
    Write-Host "   PID: $($portInUse.OwningProcess)" -ForegroundColor Yellow
    
    $response = Read-Host "Voulez-vous tuer le processus? (o/n)"
    if ($response -eq "o" -or $response -eq "O") {
        Stop-Process -Id $portInUse.OwningProcess -Force
        Write-Host "✅ Processus arrêté" -ForegroundColor Green
        Start-Sleep -Seconds 2
    } else {
        Write-Host "❌ Impossible de démarrer le serveur sur le port 3030" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Port 3030 disponible" -ForegroundColor Green
}

# Démarrer le serveur
Write-Host ""
Write-Host "🚀 Démarrage du serveur de chat..." -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Yellow
Write-Host "   - Ouvrez http://localhost:3030 dans votre navigateur" -ForegroundColor Yellow
Write-Host "   - Testez: 'list my notebooks', 'create notebook Test'" -ForegroundColor Yellow
Write-Host "   - Requêtes complexes en français supportées!" -ForegroundColor Yellow
Write-Host "   - Appuyez sur Ctrl+C pour arrêter le serveur" -ForegroundColor Yellow
Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""

# Démarrer le serveur
npx ts-node src/agents/notebooklm/start-chat-server.ts
