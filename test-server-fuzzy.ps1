#!/usr/bin/env pwsh
# Test fuzzy search on running server

Write-Host "🧪 Testing Fuzzy Search on Server" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""

# Test query with extra spaces
$query = 'Tache : envoie la requete suivante au notebook " Framework for I nternal Audit and Cash Security Methodology " : " [Command] = programme de travail. [Processus] = controles des rapprochements bancaires ". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json'

Write-Host "📝 Query:" -ForegroundColor Yellow
Write-Host $query
Write-Host ""

Write-Host "🔄 Sending request to http://localhost:3030/api/chat..." -ForegroundColor Cyan
Write-Host ""

try {
    $body = @{
        message = $query
        structured = $false
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "http://localhost:3030/api/chat" -Method Post -Body $body -ContentType "application/json"

    Write-Host "✅ Response received!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Result:" -ForegroundColor Yellow
    Write-Host $response.response
    Write-Host ""

    if ($response.response -match "Found notebook") {
        Write-Host "✅ Fuzzy search is working!" -ForegroundColor Green
        Write-Host "   The server found the notebook despite extra spaces." -ForegroundColor Green
    } else {
        Write-Host "❌ Fuzzy search is NOT working!" -ForegroundColor Red
        Write-Host "   The server did not find the notebook." -ForegroundColor Red
        Write-Host "   Please restart the server:" -ForegroundColor Yellow
        Write-Host "   npx ts-node src/agents/notebooklm/start-chat-server.ts" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Is the server running?" -ForegroundColor Yellow
    Write-Host "Start it with: npx ts-node src/agents/notebooklm/start-chat-server.ts" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
