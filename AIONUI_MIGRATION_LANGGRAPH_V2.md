# 🔄 Migration AIONUI vers LangGraph V2

## 🎯 Objectif

Migrer l'assistant NotebookLM dans AIONUI de `SimpleNotebookLMChat` vers `NotebookLMGeminiChatAgentV2` pour bénéficier de:
- ✅ Recherche fuzzy (tolère espaces, typos)
- ✅ Validation JSON backend
- ✅ Réponses structurées pour frontend
- ✅ Support multilingue (FR + EN)

## 📊 Comparaison

| Fonctionnalité | Simple Chat (Actuel) | LangGraph V2 (Nouveau) |
|----------------|----------------------|------------------------|
| Recherche fuzzy | ✅ | ✅ |
| Validation JSON | ✅ | ✅ |
| Réponses structurées | ✅ | ✅ |
| Support français | ✅ | ✅ |
| LangGraph workflow | ❌ | ✅ |
| Gemini CLI | ❌ | ✅ |
| Maintenabilité | Moyenne | Élevée |

## 🔧 Étapes de Migration

### Étape 1: Identifier le Fichier d'Intégration

Chercher où `SimpleNotebookLMChat` est importé dans AIONUI:

```powershell
# Rechercher les imports
rg "SimpleNotebookLMChat" --type ts
# ou
rg "simple-chat" --type ts
```

**Fichiers probables**:
- `src/main/index.ts` (processus principal)
- `src/main/ipc-handlers.ts` (handlers IPC)
- `src/preload/index.ts` (preload script)

### Étape 2: Remplacer l'Import

**Avant**:
```typescript
import SimpleNotebookLMChat from './agents/notebooklm/simple-chat';

const notebookLMAgent = new SimpleNotebookLMChat();
```

**Après**:
```typescript
import NotebookLMGeminiChatAgentV2 from './agents/notebooklm/langgraph-gemini-chat-v2';

const notebookLMAgent = new NotebookLMGeminiChatAgentV2();
```

### Étape 3: Mettre à Jour les Handlers IPC

**Avant**:
```typescript
ipcMain.handle('notebooklm-agent:chat', async (event, message) => {
  return await notebookLMAgent.chat(message);
});
```

**Après**:
```typescript
ipcMain.handle('notebooklm-agent:chat', async (event, message, returnStructured = false) => {
  return await notebookLMAgent.chat(message, returnStructured);
});
```

### Étape 4: Mettre à Jour le Frontend (Optionnel)

Si le frontend veut des réponses structurées:

**Avant**:
```typescript
// Renderer process
const response = await ipcRenderer.invoke('notebooklm-agent:chat', userMessage);
// response is a string
```

**Après**:
```typescript
// Renderer process
const response = await ipcRenderer.invoke('notebooklm-agent:chat', userMessage, true);
// response is NotebookLMResponse object

if (response.success && response.dataType === 'table') {
  // Format as HTML table
  renderTable(response.data, response.tableMetadata);
}
```

### Étape 5: Tester

```powershell
# Redémarrer AIONUI
$env:NODE_OPTIONS="--max-old-space-size=4096"; npm start
```

Tester avec:
```
Tache : envoie la requete au notebook " Framework for I nternal Audit and Cash Security Methodology " : " [Command] = programme de travail. [Processus] = controles des rapprochements bancaires "
```

**Résultat attendu**: Le notebook est trouvé malgré les espaces supplémentaires.

## 📁 Fichiers à Modifier

### 1. Fichier Principal (Main Process)

**Fichier**: `src/main/index.ts` ou `src/main/ipc-handlers.ts`

```typescript
// Remplacer
import SimpleNotebookLMChat from '../agents/notebooklm/simple-chat';
// Par
import NotebookLMGeminiChatAgentV2 from '../agents/notebooklm/langgraph-gemini-chat-v2';

// Remplacer
const notebookLMAgent = new SimpleNotebookLMChat();
// Par
const notebookLMAgent = new NotebookLMGeminiChatAgentV2();

// Mettre à jour le handler
ipcMain.handle('notebooklm-agent:chat', async (event, message, returnStructured = false) => {
  try {
    const response = await notebookLMAgent.chat(message, returnStructured);
    return { success: true, data: response };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});
```

### 2. Assistant Configuration

**Fichier**: `assistant/notebooklm-agent/notebooklm-agent.md`

✅ Déjà mis à jour avec les nouvelles informations.

### 3. Types TypeScript (Optionnel)

Si vous avez des types pour IPC:

```typescript
// types/ipc.ts
export interface NotebookLMChatRequest {
  message: string;
  returnStructured?: boolean;
}

export interface NotebookLMChatResponse {
  success: boolean;
  data?: string | NotebookLMResponse;
  error?: string;
}
```

## 🧪 Tests de Validation

### Test 1: Recherche Fuzzy

```
Input: "query notebook 'Framework for I nternal Audit' 'programme de travail'"
Expected: Trouve le notebook malgré l'espace dans "I nternal"
```

### Test 2: Support Français

```
Input: "envoie la requete au notebook 'Framework' : 'controles bancaires'"
Expected: Détecte l'intent et trouve le notebook
```

### Test 3: Réponse Structurée

```typescript
const response = await ipcRenderer.invoke('notebooklm-agent:chat', query, true);
console.log(response.dataType); // 'table'
console.log(response.tableMetadata.columns); // ['no', 'tâches clés', ...]
```

## 🔍 Dépannage

### Erreur: Cannot find module 'langgraph-gemini-chat-v2'

**Solution**: Vérifier le chemin d'import:
```typescript
import NotebookLMGeminiChatAgentV2 from '../agents/notebooklm/langgraph-gemini-chat-v2';
// ou
import NotebookLMGeminiChatAgentV2 from './agents/notebooklm/langgraph-gemini-chat-v2';
```

### Erreur: Cannot find module '@langchain/langgraph'

**Solution**: Installer les dépendances:
```powershell
npm install @langchain/langgraph @langchain/core
```

### L'agent ne trouve pas les notebooks

**Solution**: Redémarrer AIONUI pour charger le nouveau code:
```powershell
# Arrêter (Ctrl+C)
# Redémarrer
$env:NODE_OPTIONS="--max-old-space-size=4096"; npm start
```

## 📊 Vérification Post-Migration

### Checklist

- [ ] Import mis à jour dans le main process
- [ ] Handler IPC mis à jour
- [ ] Assistant configuration mis à jour
- [ ] AIONUI redémarré
- [ ] Test fuzzy search réussi
- [ ] Test support français réussi
- [ ] Test réponse structurée réussi (optionnel)

### Commandes de Test

```powershell
# Test 1: Fuzzy search
"query notebook 'Framework for I nternal Audit' 'programme de travail'"

# Test 2: French
"envoie la requete au notebook 'Framework' : 'controles bancaires'"

# Test 3: List
"list my notebooks"
```

## 🎉 Avantages Post-Migration

### Pour les Utilisateurs
- ✅ Recherche plus tolérante (typos, espaces)
- ✅ Support français natif
- ✅ Réponses plus rapides et fiables

### Pour les Développeurs
- ✅ Code plus maintenable (LangGraph workflow)
- ✅ Validation JSON automatique
- ✅ Réponses structurées pour le frontend
- ✅ Facile à étendre avec de nouveaux nodes

### Pour le Frontend
- ✅ Données propres et validées
- ✅ Métadonnées de table disponibles
- ✅ Formatage facilité (colonnes, lignes)

## 📝 Rollback (Si Nécessaire)

Si la migration pose problème, revenir à l'ancienne version:

```typescript
// Revenir à Simple Chat
import SimpleNotebookLMChat from '../agents/notebooklm/simple-chat';
const notebookLMAgent = new SimpleNotebookLMChat();

ipcMain.handle('notebooklm-agent:chat', async (event, message) => {
  return await notebookLMAgent.chat(message);
});
```

## 🚀 Prochaines Étapes

Après migration réussie:

1. ✅ Tester toutes les fonctionnalités
2. ✅ Mettre à jour la documentation utilisateur
3. ✅ Former les utilisateurs aux nouvelles capacités
4. ✅ Monitorer les performances
5. ✅ Collecter les retours utilisateurs

## 📚 Documentation

- **[NOTEBOOKLM_LANGGRAPH_V2_INTEGRATION.md](./NOTEBOOKLM_LANGGRAPH_V2_INTEGRATION.md)** - Documentation technique complète
- **[assistant/notebooklm-agent/notebooklm-agent.md](./assistant/notebooklm-agent/notebooklm-agent.md)** - Configuration assistant
- **[src/agents/notebooklm/langgraph-gemini-chat-v2.ts](./src/agents/notebooklm/langgraph-gemini-chat-v2.ts)** - Code source

---

**Date**: 2026-02-20  
**Version**: 2.0.0  
**Status**: ✅ PRÊT POUR MIGRATION  
**Temps Estimé**: 15-30 minutes
