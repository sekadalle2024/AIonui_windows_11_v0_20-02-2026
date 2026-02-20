# n8n Microservice - Implémentation Complète

## ✅ Statut: TERMINÉ

L'architecture microservice pour n8n a été implémentée avec succès, suivant le même modèle que les agents Audit Interne et NotebookLM.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Utilisateur (AIONUI)                      │
│  - Sélectionne "n8n Workflow"                               │
│  - Tape sa requête                                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         Frontend: N8nChat.tsx (AIONUI)                       │
│  - Composant React sans agent conversationnel               │
│  - N8nSendBox envoie au backend                             │
│  - parseN8nResponse() parse et affiche                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ HTTP POST
┌─────────────────────────────────────────────────────────────┐
│   Backend: n8n-server.ts (http://localhost:3458)            │
│  - Endpoint: POST /api/n8n/execute                          │
│  - Endpoint: GET /health                                    │
│  - Appelle l'endpoint n8n externe                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ HTTP POST
┌─────────────────────────────────────────────────────────────┐
│   n8n Endpoint (externe)                                     │
│   https://fetanif511.app.n8n.cloud/webhook/integration      │
│  - Exécute le workflow n8n                                  │
│  - Retourne les données structurées                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ JSON response
┌─────────────────────────────────────────────────────────────┐
│   Backend: normalizeN8nResponse()                            │
│  - Détecte le format de réponse                             │
│  - Normalise en format standard                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ Normalized JSON
┌─────────────────────────────────────────────────────────────┐
│   Frontend: parseN8nResponse() (AIONUI)                     │
│  - Convertit en Markdown                                    │
│  - Affiche de manière structurée                            │
└─────────────────────────────────────────────────────────────┘
```

## Fichiers créés

### Backend

1. **`src/agents/n8n/n8n-server.ts`**
   - Serveur Express sur port 3458
   - Endpoint POST /api/n8n/execute
   - Endpoint GET /health
   - Appelle l'endpoint n8n externe
   - Normalise les réponses

2. **`src/agents/n8n/n8nResponseParser.ts`**
   - Détection automatique du type de table
   - Conversion en Markdown
   - Support de 4 formats de réponse n8n

### Frontend

1. **`src/renderer/pages/conversation/n8n/N8nChat.tsx`**
   - Composant principal
   - Affiche MessageList + N8nSendBox

2. **`src/renderer/pages/conversation/n8n/N8nSendBox.tsx`**
   - Envoie requêtes au backend
   - Parse les réponses avec n8nResponseParser
   - Affiche de manière structurée

### Configuration

1. **`src/types/acpTypes.ts`** (modifié)
   - Ajouté 'n8n' au PresetAgentType

2. **`src/common/presets/assistantPresets.ts`** (modifié)
   - Ajouté preset 'n8n-workflow' avec presetAgentType: 'n8n'

3. **`src/renderer/pages/conversation/ChatConversation.tsx`** (modifié)
   - Ajouté routage pour n8n
   - Détection du preset 'n8n-workflow'

### Scripts

1. **`scripts/start-n8n-agent.ps1`**
   - Démarre le backend n8n

2. **`START_COMPLETE.ps1`** (modifié)
   - Démarre les 3 backends (Audit + NotebookLM + n8n) + AIONUI

## Formats de réponse supportés

### FORMAT 1: Array avec output

```json
[
  {
    "output": "Contenu markdown...",
    "stats": { ... }
  }
]
```

**Traitement:** Extraction directe de `output`

### FORMAT 2: Object avec tables

```json
{
  "status": "success",
  "tables": [
    { "markdown": "..." },
    { "markdown": "..." }
  ]
}
```

**Traitement:** Concaténation des markdown avec séparateurs

### FORMAT 3: Direct output

```json
{
  "output": "Contenu markdown..."
}
```

**Traitement:** Extraction directe de `output`

### FORMAT 4: Programme de travail (structured data)

```json
[
  {
    "data": {
      "Etape mission - Programme": [
        {
          "table 1": {
            "Etape de mission": "...",
            "Norme": "...",
            "Méthode": "...",
            "Reference": "..."
          }
        },
        {
          "table 2": [
            {
              "no": 1,
              "tâches clés": "...",
              "Point de controle": "...",
              "Risque": "...",
              "contrôle audit": "...",
              "Document": "..."
            }
          ]
        }
      ]
    }
  }
]
```

**Traitement:** Conversion automatique en tableaux Markdown

## Détection automatique des types de tables

### Type 1: Header (En-tête)

**Critères:**
- Objet (non array)
- 2-5 propriétés simples
- Mots-clés: etape, reference, titre, date, version

**Affichage:**
```markdown
| Rubrique | Description |
|----------|-------------|
| **Etape de mission** | Programme de travail |
| **Norme** | 13.6 Programme de travail |
```

### Type 2: Data Array (Tableau de données)

**Critères:**
- Array d'objets
- Plusieurs lignes de données

**Affichage:**
```markdown
### 📑 Programme de Travail - Contrôles Audit

| no | tâches clés | Point de controle | Risque | Document |
|----|-------------|-------------------|--------|----------|
| 1  | ...         | ...               | ...    | ...      |
| 2  | ...         | ...               | ...    | ...      |
```

### Type 3: Download (Téléchargements)

**Critères:**
- Contient des URLs
- Mots-clés: telecharger, download

**Affichage:**
```markdown
## 📥 Ressources et Téléchargements

🔗 **[Document PDF](https://example.com/doc.pdf)**
```

## Endpoint n8n

**URL:** `https://fetanif511.app.n8n.cloud/webhook/integration`

**Timeout:** 10 minutes (600 000 ms)

**Format de requête:**
```json
{
  "question": "Génère un programme de travail pour l'inventaire de caisse"
}
```

Ou avec attachments:
```json
{
  "data": {
    "question": "...",
    "attachments": [...]
  }
}
```

## Exemples d'utilisation

### Requête simple

**Input:**
```
Génère un programme de travail pour l'inventaire de caisse
```

**Output:**
```markdown
| Rubrique | Description |
|----------|-------------|
| **Etape de mission** | Programme de travail |
| **Norme** | 13.6 Programme de travail |
| **Méthode** | Méthode des contrôles clés par les risques |
| **Reference** | Programme-001 |

### 📑 Programme de Travail - Contrôles Audit

| no | tâches clés | Point de controle | Risque | Document |
|----|-------------|-------------------|--------|----------|
| 1  | Vérifier l'existence physique de la caisse | Comptage physique | Détournement | PV de comptage |
| 2  | Rapprocher avec le solde comptable | Rapprochement | Erreur d'enregistrement | Balance |
...
```

## Démarrage

### Option 1: Script complet (recommandé)

```powershell
.\START_COMPLETE.ps1
```

Démarre:
- Backend Audit Interne (port 3456)
- Backend NotebookLM (port 3457)
- Backend n8n (port 3458)
- AIONUI avec 8GB de mémoire

### Option 2: Backend n8n seul

```powershell
.\scripts\start-n8n-agent.ps1
```

Puis démarrer AIONUI séparément:
```powershell
npm start
```

## Vérification

### Health check

```bash
curl http://localhost:3458/health
```

**Réponse:**
```json
{
  "status": "ok",
  "service": "n8n-backend",
  "port": 3458,
  "endpoint": "https://fetanif511.app.n8n.cloud/webhook/integration"
}
```

### Test manuel

```bash
curl -X POST http://localhost:3458/api/n8n/execute \
  -H "Content-Type: application/json" \
  -d '{"userMessage": "Génère un programme de travail pour l inventaire"}'
```

## Gestion des erreurs

### Timeout (10 minutes)

**Message:**
```
⏱️ Request timeout: The n8n workflow took too long to respond (>10 minutes).

Solutions:
1. Augmentez le timeout du backend
2. Simplifiez votre requête
3. Vérifiez les logs du workflow n8n
```

### Network error

**Message:**
```
🌐 Network error: Unable to connect to n8n endpoint.

Vérifications:
1. Le serveur n8n backend est-il démarré sur http://localhost:3458 ?
2. Le workflow n8n est-il actif ?
3. L'endpoint n8n est-il accessible ?
```

### n8n API error

**Message:**
```
❌ n8n API error: 500 Internal Server Error

Check n8n workflow:
- Review workflow execution logs
- Verify all nodes are properly configured
- Check for error messages in n8n
```

## Avantages de l'architecture

✅ **Endpoint externe** - Appelle un workflow n8n existant  
✅ **Détection automatique** - Identifie le format de réponse  
✅ **Conversion Markdown** - Tableaux structurés automatiques  
✅ **Timeout configurable** - 10 minutes par défaut pour LLM  
✅ **Gestion d'erreurs** - Messages clairs et troubleshooting  
✅ **Pas d'agent conversationnel** - Affichage contrôlé  
✅ **Réutilisable** - Backend indépendant  

## Différences avec les autres agents

| Aspect | Audit Interne | NotebookLM | n8n |
|--------|---------------|------------|-----|
| **Port** | 3456 | 3457 | 3458 |
| **Workflow** | LangGraph 1 node | LangGraph 3 nodes | Direct API call |
| **Endpoint** | Interne (Gemini) | Interne (MCP CLI) | Externe (n8n) |
| **Parsing** | Structured Output | Fuzzy search + validation | Format detection |
| **Timeout** | Standard | Standard | 10 minutes |
| **Complexité** | Simple | Moyenne | Simple |

## Extraction depuis Claraverse

Les éléments suivants ont été extraits de `claraApiService.ts`:

1. **URL endpoint n8n:**
   ```typescript
   private n8nEndpoint = "https://fetanif511.app.n8n.cloud/webhook/integration";
   ```

2. **Timeout:**
   ```typescript
   private n8nTimeout = 10 * 60 * 1000; // 10 minutes
   ```

3. **Normalisation de réponse:**
   - `normalizeN8nResponse()` - Détecte 4 formats
   - `detectTableType()` - Identifie le type de table
   - `convertStructuredDataToMarkdown()` - Conversion principale

4. **Conversion Markdown:**
   - `convertHeaderTableToMarkdown()` - En-têtes
   - `convertArrayTableToMarkdown()` - Tableaux de données
   - `convertDownloadTableToMarkdown()` - Liens de téléchargement
   - `convertGenericStructureToMarkdown()` - Fallback

## Prochaines étapes possibles

1. **Ajouter support pour attachments:**
   - Upload de fichiers
   - Traitement d'images
   - Analyse de documents

2. **Améliorer la détection de format:**
   - Plus de types de tables
   - Détection plus robuste
   - Support de formats personnalisés

3. **Ajouter un cache:**
   - Cache des réponses n8n
   - Éviter les appels répétés
   - Améliorer les performances

4. **Configuration dynamique:**
   - Changer l'endpoint n8n
   - Ajuster le timeout
   - Personnaliser le parsing

## Conclusion

L'architecture microservice pour n8n est maintenant complète et fonctionnelle. Elle permet d'appeler un endpoint n8n externe, de détecter automatiquement le format de réponse, et de convertir les données structurées en Markdown pour un affichage optimal dans AIONUI.

**Pour tester:**
1. Lancez `.\START_COMPLETE.ps1`
2. Sélectionnez "n8n Workflow" (🔄) dans AIONUI
3. Essayez: `Génère un programme de travail pour l'inventaire de caisse`

Les réponses s'afficheront directement sous forme de tableaux structurés, sans commentaires additionnels de l'agent.
