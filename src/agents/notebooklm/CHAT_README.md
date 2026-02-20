# NotebookLM LangGraph Chat Agent

Chat interactif pour NotebookLM utilisant LangGraph.js et Gemini CLI.

## 🎯 Architecture

```
User Input
    ↓
LangGraph State Machine
    ↓
┌─────────────────────────────────────┐
│  1. Understand (Gemini CLI)         │
│     - Analyse l'intention           │
│     - Extrait les paramètres        │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│  2. Execute (NotebookLM CLI)        │
│     - Exécute la commande           │
│     - Gère les erreurs              │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│  3. Respond (Format Response)       │
│     - Formate la réponse            │
│     - Ajoute des emojis             │
└─────────────────────────────────────┘
    ↓
Response to User
```

## 🚀 Utilisation

### Chat Interactif

```bash
# Lancer le chat interactif
npx ts-node src/agents/notebooklm/langgraph-gemini-chat.ts
```

### Tests Automatisés

```bash
# Exécuter les tests
npx ts-node src/agents/notebooklm/test-chat.ts
```

### Utilisation Programmatique

```typescript
import NotebookLMGeminiChatAgent from './agents/notebooklm/langgraph-gemini-chat';

const agent = new NotebookLMGeminiChatAgent();

// Envoyer un message
const response = await agent.chat('list my notebooks');
console.log(response);

// Ou démarrer une session interactive
await agent.startInteractiveChat();
```

## 💬 Commandes Disponibles

### Notebooks
```
list my notebooks
create notebook 'AI Research 2026'
```

### Recherche
```
research 'AI trends 2026'
search for 'quantum computing'
```

### Génération de Contenu
```
generate podcast
create video
generate report
```

### Statut & Requêtes
```
check status
query 'What are the main findings?'
```

### Aide
```
help
```

## 🎨 Fonctionnalités

### 1. Compréhension du Langage Naturel

Le chat utilise **Gemini CLI** pour comprendre l'intention de l'utilisateur:

```typescript
// Gemini analyse le message et retourne:
{
  "intent": "create_notebook",
  "params": {
    "title": "AI Research 2026"
  }
}
```

### 2. Contexte de Session

Le chat se souvient du dernier notebook créé:

```
You: create notebook 'AI Research'
Agent: ✅ Notebook created! ID: abc123-...

You: generate podcast
Agent: 🎙️ Using notebook abc123-...
```

### 3. Fallback Pattern Matching

Si Gemini CLI échoue, le système utilise un pattern matching de secours:

```typescript
// Détection basique par mots-clés
if (input.includes('list') && input.includes('notebook')) {
  intent = 'list_notebooks';
}
```

### 4. Gestion d'Erreurs

```typescript
try {
  const result = await agent.chat('invalid command');
} catch (error) {
  console.error('Error:', error.message);
}
```

## 🔧 Configuration

### Gemini CLI

Le chat utilise `gemini-cli` pour la compréhension du langage naturel. Assurez-vous qu'il est installé et configuré:

```bash
# Vérifier l'installation
gemini-cli --version

# Si non installé, suivre les instructions de Claraverse
```

### NotebookLM CLI

```bash
# Vérifier l'authentification
nlm login --check

# Si expiré, se ré-authentifier
nlm login
```

### Variables d'Environnement

```bash
# PATH pour nlm
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"

# Encodage Python
export PYTHONIOENCODING="utf-8"
```

## 📊 État du Graph

Le LangGraph maintient un état pendant la conversation:

```typescript
interface ChatState {
  messages: BaseMessage[];      // Historique des messages
  intent?: string;              // Intention détectée
  params?: any;                 // Paramètres extraits
  result?: string;              // Résultat de l'exécution
  lastNotebookId?: string;      // Dernier notebook utilisé
}
```

## 🎯 Workflow LangGraph

```typescript
const workflow = new StateGraph<ChatState>({
  channels: {
    messages: { ... },
    intent: { ... },
    params: { ... },
    result: { ... },
    lastNotebookId: { ... },
  },
});

// Nodes
workflow.addNode('understand', understandWithGemini);
workflow.addNode('execute', executeCommand);
workflow.addNode('respond', generateResponse);

// Edges
workflow.addEdge(START, 'understand');
workflow.addEdge('understand', 'execute');
workflow.addEdge('execute', 'respond');
workflow.addEdge('respond', END);
```

## 🔍 Exemples de Conversations

### Exemple 1: Créer et Générer

```
You: create notebook 'AI Trends 2026'
Agent: ✅ Notebook created!
       ID: abc123-def456-...
       💡 You can now use "generate podcast" without specifying the ID.

You: generate podcast
Agent: 🎙️ Podcast generation started!
       ✓ Audio Overview queued
       Format: deep_dive

You: check status
Agent: 📊 Studio status:
       [
         {
           "artifact_id": "xyz789-...",
           "type": "audio",
           "status": "in_progress"
         }
       ]
```

### Exemple 2: Recherche

```
You: research 'quantum computing advances'
Agent: 🔍 Research started!
       ✓ Created notebook: Research: quantum computing advances
       ✓ Fast research mode initiated
       💡 Notebook ID: abc123-...
       You can now check status or generate content.

You: check status
Agent: 📊 Studio status:
       Research in progress...
```

### Exemple 3: Langage Naturel

```
You: Can you show me all my notebooks?
Agent: 📚 Your notebooks:
       [
         {
           "id": "abc123-...",
           "title": "AI Research 2026",
           "source_count": 3
         },
         ...
       ]

You: I want to create a new one called "Machine Learning"
Agent: ✅ Notebook created!
       ID: def456-...
```

## 🚦 Intégration dans Claraverse

### Option 1: IPC

```typescript
// Main process
import NotebookLMGeminiChatAgent from './agents/notebooklm/langgraph-gemini-chat';

const chatAgent = new NotebookLMGeminiChatAgent();

ipcMain.handle('notebooklm:chat', async (event, message) => {
  return await chatAgent.chat(message);
});
```

### Option 2: WebSocket

```typescript
import { WebSocketServer } from 'ws';
import NotebookLMGeminiChatAgent from './agents/notebooklm/langgraph-gemini-chat';

const wss = new WebSocketServer({ port: 8080 });
const chatAgent = new NotebookLMGeminiChatAgent();

wss.on('connection', (ws) => {
  ws.on('message', async (message) => {
    const response = await chatAgent.chat(message.toString());
    ws.send(response);
  });
});
```

### Option 3: REST API

```typescript
import express from 'express';
import NotebookLMGeminiChatAgent from './agents/notebooklm/langgraph-gemini-chat';

const app = express();
const chatAgent = new NotebookLMGeminiChatAgent();

app.post('/api/chat', async (req, res) => {
  const response = await chatAgent.chat(req.body.message);
  res.json({ response });
});
```

## 📝 Notes

### Gemini CLI vs Pattern Matching

- **Gemini CLI**: Meilleure compréhension du langage naturel, mais nécessite une connexion
- **Pattern Matching**: Fallback rapide et fiable, mais moins flexible

### Performance

- **Gemini CLI**: ~1-3 secondes pour l'analyse
- **Pattern Matching**: <100ms
- **NotebookLM CLI**: ~2-5 secondes par commande

### Limitations

- Timeout de 30 secondes pour Gemini CLI
- Timeout de 120 secondes pour NotebookLM CLI
- Nécessite l'authentification NotebookLM active

## 🎓 Ressources

- **LangGraph.js**: https://langchain-ai.github.io/langgraphjs/
- **NotebookLM CLI**: Run `nlm --ai`
- **Gemini CLI**: Documentation Claraverse
- **Agent Code**: `src/agents/notebooklm/langgraph-gemini-chat.ts`

## 🐛 Dépannage

### Gemini CLI ne fonctionne pas

```bash
# Vérifier l'installation
gemini-cli --version

# Le chat utilisera automatiquement le fallback pattern matching
```

### NotebookLM Authentication Expired

```bash
# Ré-authentifier
nlm login
```

### Erreur de Timeout

```typescript
// Augmenter le timeout dans le code
timeout: 300000 // 5 minutes
```

## ✅ Checklist

- [x] LangGraph workflow implémenté
- [x] Gemini CLI intégration
- [x] Pattern matching fallback
- [x] Gestion du contexte de session
- [x] Chat interactif
- [x] Tests automatisés
- [x] Documentation complète
- [ ] Intégration UI Claraverse
- [ ] Streaming des réponses longues
- [ ] Historique persistant
