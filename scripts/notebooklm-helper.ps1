# Script d'aide pour NotebookLM MCP
# Usage: .\scripts\notebooklm-helper.ps1 [command] [args]

param(
    [Parameter(Position=0)]
    [string]$Command = "help",
    
    [Parameter(Position=1, ValueFromRemainingArguments=$true)]
    [string[]]$Args
)

# Configuration
$env:PATH += ";C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
$env:PYTHONIOENCODING = "utf-8"

function Show-Help {
    Write-Host "NotebookLM MCP Helper Script" -ForegroundColor Cyan
    Write-Host "=============================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Usage: .\scripts\notebooklm-helper.ps1 [command] [args]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Commands:" -ForegroundColor Green
    Write-Host "  login              - Authentification avec NotebookLM"
    Write-Host "  check-auth         - Vérifier l'authentification"
    Write-Host "  list-notebooks     - Lister tous les notebooks"
    Write-Host "  create-notebook    - Créer un nouveau notebook"
    Write-Host "  list-sources       - Lister les sources d'un notebook"
    Write-Host "  add-url            - Ajouter une URL à un notebook"
    Write-Host "  research           - Lancer une recherche web"
    Write-Host "  create-audio       - Créer un podcast audio"
    Write-Host "  create-video       - Créer une vidéo"
    Write-Host "  status             - Vérifier le statut du studio"
    Write-Host "  doctor             - Diagnostiquer les problèmes"
    Write-Host "  update             - Mettre à jour le package"
    Write-Host "  version            - Afficher la version"
    Write-Host "  help               - Afficher cette aide"
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Magenta
    Write-Host "  .\scripts\notebooklm-helper.ps1 login"
    Write-Host "  .\scripts\notebooklm-helper.ps1 list-notebooks"
    Write-Host "  .\scripts\notebooklm-helper.ps1 create-notebook 'Mon Projet'"
    Write-Host ""
}

function Invoke-Login {
    Write-Host "Authentification avec NotebookLM..." -ForegroundColor Cyan
    nlm login
}

function Invoke-CheckAuth {
    Write-Host "Vérification de l'authentification..." -ForegroundColor Cyan
    nlm login --check
}

function Invoke-ListNotebooks {
    Write-Host "Liste des notebooks..." -ForegroundColor Cyan
    nlm notebook list
}

function Invoke-CreateNotebook {
    if ($Args.Count -eq 0) {
        Write-Host "Erreur: Nom du notebook requis" -ForegroundColor Red
        Write-Host "Usage: .\scripts\notebooklm-helper.ps1 create-notebook 'Nom du Notebook'" -ForegroundColor Yellow
        return
    }
    $title = $Args -join " "
    Write-Host "Création du notebook '$title'..." -ForegroundColor Cyan
    nlm notebook create $title
}

function Invoke-ListSources {
    if ($Args.Count -eq 0) {
        Write-Host "Erreur: ID du notebook requis" -ForegroundColor Red
        Write-Host "Usage: .\scripts\notebooklm-helper.ps1 list-sources <notebook-id>" -ForegroundColor Yellow
        return
    }
    $notebookId = $Args[0]
    Write-Host "Liste des sources du notebook $notebookId..." -ForegroundColor Cyan
    nlm source list-drive $notebookId
}

function Invoke-AddUrl {
    if ($Args.Count -lt 2) {
        Write-Host "Erreur: ID du notebook et URL requis" -ForegroundColor Red
        Write-Host "Usage: .\scripts\notebooklm-helper.ps1 add-url <notebook-id> <url>" -ForegroundColor Yellow
        return
    }
    $notebookId = $Args[0]
    $url = $Args[1]
    Write-Host "Ajout de l'URL au notebook..." -ForegroundColor Cyan
    nlm source add $notebookId --url $url
}

function Invoke-Research {
    if ($Args.Count -eq 0) {
        Write-Host "Erreur: Requête de recherche requise" -ForegroundColor Red
        Write-Host "Usage: .\scripts\notebooklm-helper.ps1 research 'ma recherche' [--mode fast|deep]" -ForegroundColor Yellow
        return
    }
    $query = $Args -join " "
    Write-Host "Lancement de la recherche: $query..." -ForegroundColor Cyan
    nlm research start $query
}

function Invoke-CreateAudio {
    if ($Args.Count -eq 0) {
        Write-Host "Erreur: ID du notebook requis" -ForegroundColor Red
        Write-Host "Usage: .\scripts\notebooklm-helper.ps1 create-audio <notebook-id>" -ForegroundColor Yellow
        return
    }
    $notebookId = $Args[0]
    Write-Host "Création du podcast audio..." -ForegroundColor Cyan
    nlm studio create $notebookId --type audio --confirm
}

function Invoke-CreateVideo {
    if ($Args.Count -eq 0) {
        Write-Host "Erreur: ID du notebook requis" -ForegroundColor Red
        Write-Host "Usage: .\scripts\notebooklm-helper.ps1 create-video <notebook-id>" -ForegroundColor Yellow
        return
    }
    $notebookId = $Args[0]
    Write-Host "Création de la vidéo..." -ForegroundColor Cyan
    nlm studio create $notebookId --type video --confirm
}

function Invoke-Status {
    if ($Args.Count -eq 0) {
        Write-Host "Erreur: ID du notebook requis" -ForegroundColor Red
        Write-Host "Usage: .\scripts\notebooklm-helper.ps1 status <notebook-id>" -ForegroundColor Yellow
        return
    }
    $notebookId = $Args[0]
    Write-Host "Vérification du statut..." -ForegroundColor Cyan
    nlm studio status $notebookId
}

function Invoke-Doctor {
    Write-Host "Diagnostic du système..." -ForegroundColor Cyan
    nlm doctor
}

function Invoke-Update {
    Write-Host "Mise à jour de notebooklm-mcp-cli..." -ForegroundColor Cyan
    pip install --upgrade notebooklm-mcp-cli
}

function Invoke-Version {
    Write-Host "Version de notebooklm-mcp-cli:" -ForegroundColor Cyan
    nlm --version
}

# Exécution de la commande
switch ($Command.ToLower()) {
    "login" { Invoke-Login }
    "check-auth" { Invoke-CheckAuth }
    "list-notebooks" { Invoke-ListNotebooks }
    "create-notebook" { Invoke-CreateNotebook }
    "list-sources" { Invoke-ListSources }
    "add-url" { Invoke-AddUrl }
    "research" { Invoke-Research }
    "create-audio" { Invoke-CreateAudio }
    "create-video" { Invoke-CreateVideo }
    "status" { Invoke-Status }
    "doctor" { Invoke-Doctor }
    "update" { Invoke-Update }
    "version" { Invoke-Version }
    "help" { Show-Help }
    default {
        Write-Host "Commande inconnue: $Command" -ForegroundColor Red
        Write-Host ""
        Show-Help
    }
}
