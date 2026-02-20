# 🚀 Guide Rapide : Utiliser NotebookLM dans Claraverse

## ⚠️ Problème Actuel

L'agent Gemini :
1. ❌ Cherche des fichiers au lieu d'utiliser les outils MCP
2. ❌ Erreur : "No capacity available for model gemini-3-flash-preview"

## ✅ Solution Immédiate

### Option 1 : Utiliser Claude ou GPT-4

1. **Créer une nouvelle conversation**
2. **Sélectionner Claude ou GPT-4** (pas Gemini)
3. **Sélectionner l'assistant NotebookLM**
4. **Demander** : "Liste mes notebooks NotebookLM"

### Option 2 : Guider l'Agent Explicitement

Si l'agent cherche des fichiers, lui dire :

```
Ne cherche pas de fichiers. Utilise directement l'outil MCP :
mcp_notebooklm_mcp_notebook_list
```

## 📝 Commandes à Tester

### 1. Lister les Notebooks
```
Liste mes notebooks NotebookLM
```

L'agent devrait appeler : `mcp_notebooklm_mcp_notebook_list`

### 2. Créer un Notebook
```
Crée un notebook appelé "Test Claraverse"
```

L'agent devrait appeler : `mcp_notebooklm_mcp_notebook_create`

### 3. Vérifier l'Authentification
```
Vérifie l'authentification NotebookLM
```

L'agent devrait appeler : `mcp_notebooklm_mcp_server_info`

## 🔧 Si Ça Ne Marche Toujours Pas

### 1. Redémarrer Claraverse
```powershell
# Arrêter l'application
# Relancer avec :
$env:NODE_OPTIONS="--max-old-space-size=4096"; npm start
```

### 2. Vérifier l'Authentification NotebookLM
```powershell
$env:PATH += ";C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
nlm login --check
```

Si expiré :
```powershell
nlm login
```

### 3. Tester la CLI Directement
```powershell
$env:PATH += ";C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
nlm notebook list
```

Si ça marche, le problème est dans Claraverse (MCP non chargé).

## 🎯 Exemple de Conversation Réussie

**Utilisateur** : "Liste mes notebooks NotebookLM"

**Agent (correct)** :
```
Je vais utiliser l'outil MCP pour lister vos notebooks.
[Appelle mcp_notebooklm_mcp_notebook_list]
Voici vos notebooks :
1. Notebook A (5 sources)
2. Notebook B (3 sources)
...
```

**Agent (incorrect)** :
```
Je vais chercher le script notebooklm-helper.ps1...
[Cherche des fichiers]
❌ Erreur
```

## 💡 Conseils

1. **Toujours utiliser Claude ou GPT-4** pour NotebookLM (pas Gemini actuellement)
2. **Être explicite** si l'agent se trompe : "Utilise l'outil MCP mcp_notebooklm_mcp_notebook_list"
3. **Vérifier l'authentification** avant de commencer : `nlm login --check`
4. **Redémarrer Claraverse** après avoir modifié les skills

## 📚 Documentation Complète

- **TROUBLESHOOTING_MCP.md** - Dépannage détaillé
- **README_NOTEBOOKLM.md** - Guide complet
- **INSTALLATION_COMPLETE.md** - Résumé installation
- **docs/NOTEBOOKLM_INTEGRATION.md** - Guide d'intégration

## ✅ Checklist de Vérification

- [ ] Claraverse redémarré
- [ ] Modèle Claude ou GPT-4 sélectionné (pas Gemini)
- [ ] Assistant NotebookLM sélectionné
- [ ] Authentification NotebookLM valide (`nlm login --check`)
- [ ] Configuration MCP présente (`.kiro/settings/mcp.json`)
- [ ] Skill NotebookLM avec front-matter YAML (`skills/notebooklm/SKILL.md`)

Si tous les points sont cochés, ça devrait fonctionner ! 🎉
