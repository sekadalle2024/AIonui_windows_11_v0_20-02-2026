# Architecture Microservice - Agent NotebookLM

## Vue d'ensemble

Architecture microservice similaire à l'agent Audit Interne, mais avec un workflow LangGraph à 3 nodes pour gérer les requêtes NotebookLM.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Utilisateur (AIONUI)                      │
│  - Sélectionne "LangGraph NotebookLM"                       │
│  - Tape sa requête (ex: "Liste mes notebooks")             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         Frontend: NotebookLMChat.tsx (AIONUI)                │
│  - Composant React sans agent conversationnel               │
│  - NotebookLMSendBox envoie au backend                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ HTTP POST
┌─────────────────────────────────────────────────────────────┐
│   Backend: notebooklm-server.ts (http://localhost:3457)     │
│  - Endpoint: POST /api/notebooklm/execute                   │
│  - Reçoit: { userMessage, model }                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│      Workflow LangGraph: notebooklmAgent.ts (3 nodes)       │
│                                                              │
│  NODE 1: Query Analyst                                      │
│  - Analyse la requête utilisateur                           │
│  - Exécute tool "list_notebooks"                            │
│  - Identifie le notebook concerné                           │
│  - Extrait le libellé exact                                 │
│                                                              │
│  NODE 2: CLI Executor                                       │
│  - Exécute la CLI NotebookLM                                │
│  - Utilise le libellé exact du notebook                     │
│  - Retourne la réponse JSON                                 │
│                                                              │
│  NODE 3: Validator (Structured Output)                      │
│  - Reçoit: JSON + statut                                    │
│  - Si conforme: retourne JSON sans modification             │
│  - Si non conforme: corrige avec Structured Output          │
│  - Garantit JSON valide                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ JSON validé
┌─────────────────────────────────────────────────────────────┐
│         Frontend: parseNotebookLMResponse() (AIONUI)         │
│  - Parse le JSON validé                                     │
│  - Affiche de manière structurée                            │
│  - Format adapté au type de réponse                         │
└─────────────────────────────────────────────────────────────┘
```

## Workflow LangGraph détaillé

### State Interface

```typescript
interface NotebookLMState {
  userMessage: string;
  notebooks: Array<{ id: string; title: string }>;
  selectedNotebook: string | null;
  query: string;
  cliResponse: any;
  jsonStatus: 'valid' | 'invalid';
  validatedJson: any;
  error: string | null;
}
```

### Node 1: Query Analyst

**Responsabilités:**
- Analyser la requête utilisateur
- Lister les notebooks disponibles (tool MCP)
- Identifier le notebook concerné par fuzzy matching
- Extraire le libellé exact

**Tools:**
- `mcp_notebooklm_mcp_notebook_list` - Liste les notebooks

**Output:**
```typescript
{
  notebooks: [...],
  selectedNotebook: "Framework Audit",
  query: "programme de travail"
}
```

### Node 2: CLI Executor

**Responsabilités:**
- Exécuter la CLI NotebookLM avec le libellé exact
- Utiliser `mcp_notebooklm_mcp_notebook_query`
- Retourner la réponse brute

**Tools:**
- `mcp_notebooklm_mcp_notebook_query` - Query un notebook

**Output:**
```typescript
{
  cliResponse: { ... },
  jsonStatus: 'valid' | 'invalid'
}
```

### Node 3: Validator (Structured Output)

**Responsabilités:**
- Valider le JSON reçu
- Si invalide: corriger avec Gemini Structured Output
- Garantir un JSON conforme

**Structured Output Schema:**
```typescript
const responseSchema = {
  type: "object",
  properties: {
    answer: { type: "string" },
    sources: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          content: { type: "string" }
        }
      }
    }
  },
  required: ["answer"]
};
```

**Output:**
```typescript
{
  validatedJson: { answer: "...", sources: [...] }
}
```

## Fichiers à créer

### Backend

1. **`src/agents/notebooklm/notebooklm-server.ts`**
   - Serveur Express sur port 3457
   - Endpoint POST /api/notebooklm/execute

2. **`src/agents/notebooklm/notebooklmAgent.ts`** (modifier)
   - Workflow LangGraph à 3 nodes
   - State management
   - Tools MCP intégrés

3. **`src/agents/notebooklm/nodes/queryAnalyst.ts`**
   - Node 1: Analyse et liste notebooks

4. **`src/agents/notebooklm/nodes/cliExecutor.ts`**
   - Node 2: Exécute CLI NotebookLM

5. **`src/agents/notebooklm/nodes/validator.ts`**
   - Node 3: Valide/corrige JSON

### Frontend

1. **`src/renderer/pages/conversation/notebooklm/NotebookLMChat.tsx`**
   - Composant principal

2. **`src/renderer/pages/conversation/notebooklm/NotebookLMSendBox.tsx`**
   - Envoie requêtes + parse réponses

3. **`src/renderer/pages/conversation/ChatConversation.tsx`** (modifier)
   - Ajouter routage pour NotebookLM

### Configuration

1. **`src/types/acpTypes.ts`** (modifier)
   - Ajouter 'notebooklm' au PresetAgentType

2. **`src/common/presets/assistantPresets.ts`** (modifier)
   - Changer presetAgentType: 'gemini' → 'notebooklm'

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

### Réponse de query

```json
{
  "type": "query_response",
  "answer": "Le programme de travail comprend...",
  "sources": [
    {
      "title": "Source 1",
      "content": "Extrait pertinent..."
    }
  ]
}
```

## Avantages

✅ **Workflow structuré** - 3 nodes clairement définis  
✅ **Fuzzy matching** - Trouve le bon notebook même avec typos  
✅ **Validation garantie** - Structured Output corrige les erreurs  
✅ **Architecture microservice** - Backend réutilisable  
✅ **Pas d'agent conversationnel** - Affichage contrôlé  

## Différences avec Audit Interne

| Aspect | Audit Interne | NotebookLM |
|--------|---------------|------------|
| **Nodes** | 1 (génération directe) | 3 (analyse → exécution → validation) |
| **Tools** | Aucun (génération pure) | MCP NotebookLM (list, query) |
| **Validation** | Structured Output direct | Validation + correction |
| **Complexité** | Simple | Moyenne |
| **Port** | 3456 | 3457 |

## Prochaines étapes

1. Créer le serveur backend (notebooklm-server.ts)
2. Créer le workflow LangGraph à 3 nodes
3. Créer les composants frontend React
4. Configurer le routage dans AIONUI
5. Tester l'architecture complète

## Commandes de démarrage

```powershell
# Backend NotebookLM
.\scripts\start-notebooklm-agent.ps1

# AIONUI (avec backend Audit + NotebookLM)
.\START_COMPLETE.ps1
```

## Conclusion

Cette architecture microservice pour NotebookLM est plus complexe que celle d'Audit Interne car elle nécessite:
- Analyse de la requête
- Interaction avec la CLI NotebookLM
- Validation et correction du JSON

Mais elle suit le même principe: **Backend génère → Frontend affiche**.
