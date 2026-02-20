# Script pour lancer AIONUI avec l'agent Audit Interne configuré

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Démarrage d'AIONUI" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "L'agent Audit Interne LangGraph est configuré et prêt!" -ForegroundColor Green
Write-Host ""
Write-Host "Après le démarrage d'AIONUI:" -ForegroundColor Yellow
Write-Host "1. Sélectionnez l'agent 'Audit Interne LangGraph' (icône 🔍)" -ForegroundColor White
Write-Host "2. Envoyez une requête d'audit avec les paramètres" -ForegroundColor White
Write-Host "3. Les tableaux s'afficheront directement" -ForegroundColor White
Write-Host ""
Write-Host "Configuration: Mémoire Node.js augmentée à 8GB" -ForegroundColor Cyan
Write-Host "Démarrage d'AIONUI..." -ForegroundColor Cyan
Write-Host ""

# Augmenter la mémoire Node.js et démarrer AIONUI
$env:NODE_OPTIONS="--max-old-space-size=8192"
npm start
