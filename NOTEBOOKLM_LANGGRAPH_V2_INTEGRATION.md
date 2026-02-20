# 🚀 NotebookLM LangGraph V2 - Intégration Complète

## 🎯 Objectif

Intégrer toutes les fonctionnalités avancées dans l'agent LangGraph pour AIONUI:
- ✅ Recherche fuzzy (tolère espaces, typos)
- ✅ Validation JSON backend
- ✅ Réponses structurées pour frontend
- ✅ Support multilingue (FR + EN)

## 📐 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    LangGraph Workflow                        │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  1. UNDERSTAND (Gemini CLI + Fallback)                │ │
│  │     ├─ Detect intent                                  │ │
│  │     ├─ Extract params (title, query, etc.)            │ │
│  │     └─ Support French keywords                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                           │                                  │
│                           ▼                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  2. EXECUTE (Fuzzy Search + JSON Validation)          │ │
│  │     ├─ Find notebook by title (fuzzy)                 │ │
│  │     ├─ Execute NotebookLM CLI                         │ │
│  │     ├─ Validate and clean JSON                        │ │
│  │     └─ Extract table metadata                         │ │
│  └────────────────────────────────────────────────────────┘ │
│                           │                                  │
│                           ▼                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  3. RESPOND (Structured or Text)                      │ │
│  │     ├─ Return NotebookLMResponse (structured)         │ │
│  │     └─ Or formatted text (legacy)                     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Composants

### 1. NotebookLMGeminiChatAgentV2

**Fichier**: `src/agents/notebooklm/langgraph-gemini-chat-v2.ts`

#### Nouvelles Fonctionnalités

##### Recherche Fuzzy
```typescript
private async findNotebookByTitle(title: string): Promise<{ notebook: any; score: number } | null> {
  // Normalise les titres
  // Calcule la similarité
  // Retourne le meilleur match (score >= 50%)
}
```

##### Validation JSON
```typescript
// Dans executeCommand()
const validation = NotebookLMJsonValidator.validateAndClean(queryResult);

if (validation.isValid) {
  const dataType = NotebookLMJsonValidator.getDataType(validation.data);
  const tableMetadata = NotebookLMJsonValidator.extractTableMetadata(validation.data);
  
  structuredResponse = {
    success: true,
    notebookId: match.notebook.id,
    notebookTitle: match.notebook.title,
    matchScore: match.score,
    data: validation.data,
    dataType,
    tableMetadata,
    validation: {...},
  };
}
```

##### Support Multilingue
```typescript
// Détection française
if ((lowerInput.includes('requete') || lowerInput.includes('requête') || lowerInput.includes('envoie')) && 
    (lowerInput.includes('notebook') || lowerInput.includes('au notebook'))) {
  intent = 'query_notebook';
  // Extract title and query
}
```

### 2. Méthode chat()

```typescript
async chat(userMessage: string, returnStructured: boolean = false): Promise<string | NotebookLMResponse>
```

**Paramètres**:
- `userMessage`: Message utilisateur
- `returnStructured`: `true` pour réponse structurée, `false` pour texte

**Retour**:
- Si `returnStructured = true`: `NotebookLMResponse` (JSON)
- Si `returnStructured = false`: `string` (texte formaté)

## 🧪 Tests

### Test 1: Requête Complexe avec Fuzzy Search

```powershell
npx ts-node src/agents/notebooklm/test-langgraph-v2.ts
```

**Requête**:
```
Tache : envoie la requete suivante au notebook " Framework for I nternal Audit and Cash Security Methodology " : " [Command] = programme de travail. [Processus] = controles des rapprochements bancaires "
```

**Résultat Attendu**:
```json
{
  "success": true,
  "notebookId": "283dac10-e991-4e24-83ec-17b1edc69c9d",
  "notebookTitle": "Framework for Internal Audit and Cash Security Methodology",
  "matchScore": 0.78,
  "data": [...],
  "dataType": "table",
  "tableMetadata": {
    "columns": ["no", "tâches clés", ...],
    "rows": 10,
    "hasNestedData": false
  },
  "validation": {
    "isValid": true,
    "errors": [],
    "warnings": []
  }
}
```

### Test 2: Mode Interactif

```powershell
npx ts-node src/agents/notebooklm/langgraph-gemini-chat-v2.ts
```

## 🔌 Intégration dans AIONUI

### Option 1: Utilisation Directe

```typescript
import NotebookLMGeminiChatAgentV2 from './agents/notebooklm/langgraph-gemini-chat-v2';

const agent = new NotebookLMGeminiChatAgentV2();

// Mode texte (pour affichage simple)
const textResponse = await agent.chat(userMessage, false);
console.log(textResponse);

// Mode structuré (pour formatage frontend)
const structuredResponse = await agent.chat(userMessage, true);
if (structuredResponse.success) {
  // Format as table in frontend
  renderTable(structuredResponse.data, structuredResponse.tableMetadata);
}
```

### Option 2: Via Assistant

Mettre à jour `assistant/notebooklm-agent/notebooklm-agent.md` pour utiliser la V2:

```markdown
## Agent Configuration

Use: `NotebookLMGeminiChatAgentV2` from `src/agents/notebooklm/langgraph-gemini-chat-v2.ts`

Features:
- Fuzzy search for notebooks
- JSON validation
- Structured responses
- Multilingual support (FR + EN)
```

## 📊 Comparaison des Versions

| Fonctionnalité | Simple Chat | LangGraph V1 | LangGraph V2 |
|----------------|-------------|--------------|--------------|
| Recherche fuzzy | ✅ | ❌ | ✅ |
| Validation JSON | ✅ | ❌ | ✅ |
| Réponses structurées | ✅ | ❌ | ✅ |
| Support français | ✅ | ❌ | ✅ |
| LangGraph workflow | ❌ | ✅ | ✅ |
| Gemini CLI | ❌ | ✅ | ✅ |
| **Recommandé pour AIONUI** | ❌ | ❌ | ✅ |

## 🎯 Avantages de la V2

### 1. Recherche Fuzzy
- Tolère les espaces supplémentaires
- Tolère les typos
- Score de similarité affiché

### 2. Validation JSON
- Nettoie les données
- Valide la structure
- Détecte le type de données

### 3. Réponses Structurées
- JSON propre pour le frontend
- Métadonnées de table
- Informations de validation

### 4. LangGraph Workflow
- Workflow clair et maintenable
- Facile à étendre
- Gestion d'état robuste

### 5. Support Multilingue
- Français: `requete`, `requête`, `envoie`
- Anglais: `query`, `ask`, `send`

## 🚀 Migration

### De Simple Chat vers LangGraph V2

```typescript
// Avant (Simple Chat)
import SimpleNotebookLMChat from './simple-chat';
const chat = new SimpleNotebookLMChat();
const response = await chat.chatStructured(userMessage);

// Après (LangGraph V2)
import NotebookLMGeminiChatAgentV2 from './langgraph-gemini-chat-v2';
const agent = new NotebookLMGeminiChatAgentV2();
const response = await agent.chat(userMessage, true);
```

### De LangGraph V1 vers V2

```typescript
// Avant (V1)
import NotebookLMGeminiChatAgent from './langgraph-gemini-chat';
const agent = new NotebookLMGeminiChatAgent();
const response = await agent.chat(userMessage);

// Après (V2)
import NotebookLMGeminiChatAgentV2 from './langgraph-gemini-chat-v2';
const agent = new NotebookLMGeminiChatAgentV2();
const response = await agent.chat(userMessage, true); // structured
```

## 📝 Configuration AIONUI

### 1. Mettre à Jour l'Assistant

Fichier: `assistant/notebooklm-agent/notebooklm-agent.md`

```markdown
# NotebookLM Agent V2

Agent: NotebookLMGeminiChatAgentV2
File: src/agents/notebooklm/langgraph-gemini-chat-v2.ts

## Features
- Fuzzy search with 50% threshold
- JSON validation and cleaning
- Structured responses for frontend
- French and English support

## Usage
```typescript
const agent = new NotebookLMGeminiChatAgentV2();
const response = await agent.chat(userMessage, true);
```
```

### 2. Redémarrer AIONUI

```powershell
# Arrêter l'application (Ctrl+C)
# Redémarrer
$env:NODE_OPTIONS="--max-old-space-size=4096"; npm start
```

## 🎉 Conclusion

LangGraph V2 est la version **production ready** pour AIONUI avec:

- ✅ Toutes les fonctionnalités avancées
- ✅ Recherche fuzzy intelligente
- ✅ Validation JSON robuste
- ✅ Réponses structurées
- ✅ Support multilingue
- ✅ Workflow LangGraph maintenable

**Recommandation**: Utiliser `NotebookLMGeminiChatAgentV2` pour l'intégration finale dans AIONUI.

---

**Date**: 2026-02-20  
**Version**: 2.0.0  
**Status**: ✅ PRODUCTION READY  
**Agent**: NotebookLMGeminiChatAgentV2
