# NotebookLM Agent

Agent TypeScript pour exécuter des commandes NotebookLM CLI.

## Architecture

```
NotebookLMAgent
    ↓
NotebookLMTool
    ↓
CLI Commands (nlm)
    ↓
NotebookLM API
```

## Utilisation

### Import

```typescript
import { notebooklmAgent } from './agents/notebooklm';
```

### Exemples

```typescript
// Lister les notebooks
const result = await notebooklmAgent.processRequest('List my notebooks');

// Créer un notebook
const result = await notebooklmAgent.processRequest('Create notebook "AI Research"');

// Lancer une recherche
const result = await notebooklmAgent.processRequest('Research "AI trends 2026"');

// Générer un podcast
const result = await notebooklmAgent.processRequest('Generate podcast for notebook abc123-...');

// Vérifier le statut
const result = await notebooklmAgent.processRequest('Check status of notebook abc123-...');
```

## Commandes Disponibles

### Notebooks
- `List my notebooks` - Afficher tous les notebooks
- `Create notebook "Title"` - Créer un nouveau notebook

### Recherche
- `Research "query"` - Lancer une recherche et créer un notebook
- `Search for "query"` - Même chose que research

### Génération de Contenu
- `Generate podcast for notebook <id>` - Créer un podcast audio
- `Create video for notebook <id>` - Créer une vidéo
- `Generate report for notebook <id>` - Créer un rapport

### Statut
- `Check status of notebook <id>` - Vérifier le statut de génération
- `Query notebook <id> "question"` - Poser des questions

### Authentification
- `Check auth` - Vérifier l'authentification

## API

### NotebookLMTool

Classe de bas niveau pour exécuter des commandes CLI.

```typescript
const tool = new NotebookLMTool();

// Lister les notebooks
const notebooks = await tool.listNotebooks();

// Créer un notebook
const notebook = await tool.createNotebook('My Notebook');

// Ajouter une source
const source = await tool.addUrlSource(notebookId, 'https://example.com', true);

// Lancer une recherche
const research = await tool.startResearch('AI trends', notebookId, 'fast');

// Créer un podcast
const audio = await tool.createAudio(notebookId, 'deep_dive');

// Vérifier le statut
const status = await tool.checkStudioStatus(notebookId);
```

### NotebookLMAgent

Classe de haut niveau avec traitement du langage naturel.

```typescript
const agent = new NotebookLMAgent();

// Traiter une requête utilisateur
const response = await agent.processRequest('List my notebooks');
```

## Configuration

L'agent utilise ces paramètres par défaut :

- **nlmPath**: `C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts`
- **PYTHONIOENCODING**: `utf-8`
- **Timeout**: 120 secondes
- **Max Buffer**: 10 MB

## Tests

```bash
# Compiler TypeScript
npx tsc src/agents/notebooklm/test.ts

# Exécuter les tests
node src/agents/notebooklm/test.js
```

Ou avec ts-node :

```bash
npx ts-node src/agents/notebooklm/test.ts
```

## Intégration dans Claraverse

### Option 1 : Via IPC

```typescript
// Dans le main process
import { notebooklmAgent } from './agents/notebooklm';

ipcMain.handle('notebooklm:execute', async (event, message) => {
  return await notebooklmAgent.processRequest(message);
});

// Dans le renderer process
const result = await window.electron.ipcRenderer.invoke('notebooklm:execute', 'List my notebooks');
```

### Option 2 : Via API REST

```typescript
import express from 'express';
import { notebooklmAgent } from './agents/notebooklm';

const app = express();
app.use(express.json());

app.post('/api/notebooklm', async (req, res) => {
  try {
    const result = await notebooklmAgent.processRequest(req.body.message);
    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(3000);
```

### Option 3 : Via WebSocket

```typescript
import { WebSocketServer } from 'ws';
import { notebooklmAgent } from './agents/notebooklm';

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  ws.on('message', async (message) => {
    try {
      const result = await notebooklmAgent.processRequest(message.toString());
      ws.send(JSON.stringify({ success: true, result }));
    } catch (error: any) {
      ws.send(JSON.stringify({ success: false, error: error.message }));
    }
  });
});
```

## Gestion des Erreurs

L'agent gère automatiquement :
- Timeouts (120s)
- Erreurs CLI
- Erreurs d'authentification
- Erreurs de parsing JSON

Exemple :

```typescript
try {
  const result = await notebooklmAgent.processRequest('List my notebooks');
  console.log(result);
} catch (error) {
  console.error('Error:', error.message);
  // Gérer l'erreur (ré-authentification, retry, etc.)
}
```

## Limitations

- Timeout de 120 secondes par commande
- Buffer de 10 MB pour les sorties
- Nécessite l'authentification NotebookLM (`nlm login`)
- Limites de taux API NotebookLM (~50 requêtes/jour)

## Améliorations Futures

- [ ] Support LangGraph.js pour workflows complexes
- [ ] Cache des résultats
- [ ] Retry automatique avec backoff exponentiel
- [ ] Streaming des résultats longs
- [ ] Support multi-profils
- [ ] Gestion de queue pour les opérations longues
- [ ] Webhooks pour notifications de complétion

## Ressources

- **CLI Documentation**: Exécuter `nlm --ai`
- **Integration Guide**: `docs/NOTEBOOKLM_INTEGRATION.md`
- **Helper Script**: `scripts/notebooklm-helper.ps1`
