# NotebookLM Microservice - Implémentation Complète

## ✅ Statut: TERMINÉ

L'architecture microservice pour NotebookLM a été implémentée avec succès, suivant le même modèle que l'agent Audit Interne.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Utilisateur (AIONUI)                      │
│  - Sélectionne "LangGraph NotebookLM"                       │
│  - Tape sa requête                                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         Frontend: NotebookLMChat.tsx (AIONUI)                │
│  - Composant React sans agent conversationnel               │
│  - NotebookLMSendBox envoie au backend                      │
│  - parseNotebookLMResponse() parse et affiche               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ HTTP POST
┌─────────────────────────────────────────────────────────────┐
│   Backend: notebooklm-server.ts (http://localhost:3457)     │
│  - Endpoint: POST /api/notebooklm/execute                   │
│  - Endpoint: GET /health                                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│      Workflow LangGraph: notebooklmWorkflow.ts (3 nodes)    │
│                                                              │
│  NODE 1: Query Analyst                                      │
│  ✓ Analyse la requête utilisateur                           │
│  ✓ Liste les notebooks (MCP tool)                           │
│  ✓ Fuzzy matching pour trouver le bon notebook              │
│  ✓ Extrait la query                                         │
│                                                              │
│  NODE 2: CLI Executor                                       │
│  ✓ Exécute NotebookLM CLI avec notebook ID exact            │
│  ✓ Retourne la réponse brute                                │
│                                                              │
│  NODE 3: Validator (Structured Output)                      │
│  ✓ Valide le JSON                                           │
│  ✓ Si invalide: corrige avec Gemini Structured Output       │
│  ✓ Garantit JSON valide                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ JSON validé
┌─────────────────────────────────────────────────────────────┐
│         Frontend: parseNotebookLMResponse() (AIONUI)         │
│  ✓ Parse le JSON validé                                     │
│  ✓ Affiche de manière structurée                            │
│  ✓ Format adapté au type de réponse                         │
└─────────────────────────────────────────────────────────────┘
```

## Fichiers créés

### Backend

1. **`src/agents/notebooklm/notebooklm-server.ts`**
   - Serveur Express sur port 3457
   - Endpoint POST /api/notebooklm/execute
   - Endpoint GET /health

2. **`src/agents/notebooklm/notebooklmWorkflow.ts`**
   - Workflow LangGraph à 3 nodes
   - State management
   - Fuzzy search pour notebooks
   - Validation JSON avec Gemini

### Frontend

1. **`src/renderer/pages/conversation/notebooklm/NotebookLMChat.tsx`**
   - Composant principal
   - Affiche MessageList + NotebookLMSendBox

2. **`src/renderer/pages/conversation/notebooklm/NotebookLMSendBox.tsx`**
   - Envoie requêtes au backend
   - Parse les réponses JSON
   - Affiche de manière structurée

### Configuration

1. **`src/types/acpTypes.ts`** (modifié)
   - Ajouté 'notebooklm' au PresetAgentType

2. **`src/common/presets/assistantPresets.ts`** (modifié)
   - Changé presetAgentType: 'gemini' → 'notebooklm'

3. **`src/renderer/pages/conversation/ChatConversation.tsx`** (modifié)
   - Ajouté routage pour NotebookLM
   - Détection du preset 'langgraph-notebooklm'

### Scripts

1. **`scripts/start-notebooklm-agent.ps1`**
   - Démarre le backend NotebookLM

2. **`START_COMPLETE.ps1`** (modifié)
   - Démarre Audit Backend + NotebookLM Backend + AIONUI

## Workflow détaillé

### Node 1: Query Analyst

**Entrée:**
```typescript
{
  userMessage: "envoie la requete au notebook 'Framework Audit' : 'programme de travail'"
}
```

**Traitement:**
1. Liste tous les notebooks via MCP tool
2. Extrait le titre demandé: "Framework Audit"
3. Fuzzy matching pour trouver le meilleur match
4. Extrait la query: "programme de travail"

**Sortie:**
```typescript
{
  notebooks: [...],
  selectedNotebook: "abc123-def456-...",
  selectedNotebookTitle: "Framework for Internal Audit",
  query: "programme de travail"
}
```

### Node 2: CLI Executor

**Entrée:**
```typescript
{
  selectedNotebook: "abc123-def456-...",
  query: "programme de travail"
}
```

**Traitement:**
1. Exécute: `nlm notebook query abc123-def456-... "programme de travail"`
2. Récupère la réponse brute

**Sortie:**
```typescript
{
  cliResponse: { answer: "...", sources: [...] },
  jsonStatus: 'valid' | 'invalid'
}
```

### Node 3: Validator

**Entrée:**
```typescript
{
  cliResponse: "...",
  jsonStatus: 'invalid'
}
```

**Traitement:**
1. Si JSON valide: retourne sans modification
2. Si JSON invalide: utilise Gemini Structured Output pour corriger

**Sortie:**
```typescript
{
  validatedJson: {
    type: 'query_response',
    notebookId: "abc123-def456-...",
    notebookTitle: "Framework for Internal Audit",
    answer: "Le programme de travail comprend...",
    sources: [...]
  }
}
```

## Format de réponse

### Liste de notebooks

```json
{
  "type": "notebook_list",
  "notebooks": [
    { "id": "abc123", "title": "Framework Audit" },
    { "id": "def456", "title": "Research Notes" }
  ]
}
```

**Affichage frontend:**
```markdown
📚 **Vos Notebooks:**

1. **Framework Audit**
   - ID: `abc123`
   - Créé: 20/02/2026

2. **Research Notes**
   - ID: `def456`
   - Créé: 19/02/2026
```

### Réponse de query

```json
{
  "type": "query_response",
  "notebookId": "abc123",
  "notebookTitle": "Framework Audit",
  "answer": "Le programme de travail comprend...",
  "sources": [
    {
      "title": "Source 1",
      "content": "Extrait pertinent..."
    }
  ]
}
```

**Affichage frontend:**
```markdown
📚 **Notebook:** Framework Audit

💬 **Réponse:**

Le programme de travail comprend...

📖 **Sources:**

1. **Source 1**
   Extrait pertinent...
```

## Exemples d'utilisation

### Lister les notebooks

**Requête:**
```
liste mes notebooks
```

**Réponse:**
```markdown
📚 **Vos Notebooks:**

1. **Framework for Internal Audit**
   - ID: `abc123-def456-...`
   - Créé: 20/02/2026

2. **Research Notes**
   - ID: `xyz789-abc123-...`
   - Créé: 19/02/2026
```

### Query un notebook

**Requête:**
```
envoie la requete au notebook "Framework Audit" : "programme de travail"
```

**Réponse:**
```markdown
📚 **Notebook:** Framework for Internal Audit

💬 **Réponse:**

Le programme de travail pour l'audit interne comprend plusieurs étapes clés...

📖 **Sources:**

1. **Section 3.2 - Programme de travail**
   Le programme de travail doit être élaboré en fonction des risques identifiés...
```

## Démarrage

### Option 1: Script complet (recommandé)

```powershell
.\START_COMPLETE.ps1
```

Démarre:
- Backend Audit Interne (port 3456)
- Backend NotebookLM (port 3457)
- AIONUI avec 8GB de mémoire

### Option 2: Backend NotebookLM seul

```powershell
.\scripts\start-notebooklm-agent.ps1
```

Puis démarrer AIONUI séparément:
```powershell
npm start
```

## Vérification

### Health check

```bash
curl http://localhost:3457/health
```

**Réponse:**
```json
{
  "status": "ok",
  "service": "notebooklm-backend",
  "port": 3457
}
```

### Test manuel

```bash
curl -X POST http://localhost:3457/api/notebooklm/execute \
  -H "Content-Type: application/json" \
  -d '{"userMessage": "liste mes notebooks"}'
```

## Avantages de l'architecture

✅ **Workflow structuré** - 3 nodes clairement définis  
✅ **Fuzzy matching** - Trouve le bon notebook même avec typos  
✅ **Validation garantie** - Structured Output corrige les erreurs  
✅ **Architecture microservice** - Backend réutilisable  
✅ **Pas d'agent conversationnel** - Affichage contrôlé  
✅ **Rotation de clés API** - 8 clés Gemini pour éviter les limites  
✅ **Gestion d'erreurs** - Messages clairs pour l'utilisateur  

## Différences avec Audit Interne

| Aspect | Audit Interne | NotebookLM |
|--------|---------------|------------|
| **Nodes** | 1 (génération directe) | 3 (analyse → exécution → validation) |
| **Tools** | Aucun (génération pure) | MCP NotebookLM (list, query) |
| **Validation** | Structured Output direct | Validation + correction |
| **Complexité** | Simple | Moyenne |
| **Port** | 3456 | 3457 |
| **Fuzzy Search** | Non | Oui |

## Prochaines étapes possibles

1. **Ajouter plus de fonctionnalités NotebookLM:**
   - Créer des notebooks
   - Ajouter des sources
   - Générer des podcasts/vidéos/rapports

2. **Améliorer le fuzzy matching:**
   - Utiliser Levenshtein distance
   - Supporter les synonymes

3. **Ajouter un cache:**
   - Cache des notebooks listés
   - Éviter les appels répétés

4. **Améliorer l'affichage:**
   - Markdown enrichi
   - Liens cliquables vers les sources
   - Prévisualisation des notebooks

## Conclusion

L'architecture microservice pour NotebookLM est maintenant complète et fonctionnelle. Elle suit le même modèle que l'agent Audit Interne, avec un workflow LangGraph à 3 nodes qui garantit des réponses structurées et validées.

**Pour tester:**
1. Lancez `.\START_COMPLETE.ps1`
2. Sélectionnez "LangGraph NotebookLM" dans AIONUI
3. Essayez: `liste mes notebooks`
4. Essayez: `envoie la requete au notebook "Framework Audit" : "programme de travail"`

Les réponses s'afficheront directement sous forme structurée, sans commentaires additionnels de l'agent.
