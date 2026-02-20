# Dépannage : Agent ne trouve pas les outils MCP NotebookLM

## 🔴 Problème Observé

L'agent essaie de :
- Chercher des fichiers (`notebooklm-helper.ps1`, `.kiro/settings/mcp.json`)
- Exécuter des commandes CLI (`nlm`)
- Au lieu d'utiliser directement les outils MCP

**Erreur finale** : `[API Error: No capacity available for model gemini-3-flash-preview on the server]`

## 🔍 Causes Identifiées

### 1. Erreur API Gemini
Le modèle Gemini n'a pas de capacité disponible sur le serveur.

**Solution** : Utiliser un autre modèle (Claude, GPT-4, etc.)

### 2. L'agent ne voit pas les outils MCP
L'agent cherche des fichiers au lieu d'utiliser les outils MCP directement.

**Causes possibles** :
- Le serveur MCP n'est pas démarré
- Les outils MCP ne sont pas chargés dans la session
- Le skill n'indique pas clairement comment utiliser les outils

### 3. Le skill n'est pas assez explicite
Le skill doit indiquer clairement :
- NE PAS chercher de fichiers
- NE PAS exécuter de commandes CLI
- UTILISER les outils MCP directement

## ✅ Solutions Appliquées

### 1. Amélioration du SKILL.md

Ajout d'une section **CRITICAL** au début du skill :

```markdown
## ⚠️ CRITICAL: How to Use This Skill

**YOU MUST USE MCP TOOLS - NOT CLI COMMANDS OR FILE SEARCHES**

When a user asks about NotebookLM operations:

1. **DO NOT** search for files or scripts
2. **DO NOT** try to run CLI commands like `nlm`
3. **DO** use the MCP tools directly with names starting with `mcp_notebooklm_mcp_`
```

### 2. Exemples Clairs

Ajout d'exemples explicites :

```markdown
### Example: List Notebooks

❌ WRONG: Search for "notebooklm-helper.ps1" or try to run "nlm notebook list"

✅ CORRECT: Call the MCP tool directly:
Use tool: mcp_notebooklm_mcp_notebook_list
Parameters: { max_results: 100 }
```

## 🔧 Comment Vérifier que les Outils MCP sont Disponibles

### 1. Vérifier la Configuration MCP

```bash
cat .kiro/settings/mcp.json
```

Devrait afficher :
```json
{
  "mcpServers": {
    "notebooklm-mcp": {
      "command": "C:\\Users\\LEADER\\AppData\\Roaming\\Python\\Python314\\Scripts\\notebooklm-mcp.exe",
      "disabled": false,
      "autoApprove": [],
      "env": {
        "PYTHONIOENCODING": "utf-8"
      }
    }
  }
}
```

### 2. Vérifier que le Serveur MCP est Accessible

```powershell
C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts\notebooklm-mcp.exe --version
```

### 3. Vérifier l'Authentification

```bash
nlm login --check
```

## 🎯 Comment Utiliser Correctement

### Dans Claraverse

1. **Créer une conversation avec l'assistant NotebookLM**
2. **Demander une opération** : "Liste mes notebooks"
3. **L'agent devrait** :
   - Voir les outils MCP disponibles
   - Appeler `mcp_notebooklm_mcp_notebook_list`
   - Afficher les résultats

### Si l'agent cherche des fichiers

**Réponse à donner** :
```
Ne cherche pas de fichiers. Utilise directement l'outil MCP :
mcp_notebooklm_mcp_notebook_list avec max_results: 100
```

## 📋 Liste des Outils MCP Disponibles

Tous les outils commencent par `mcp_notebooklm_mcp_` :

### Notebooks (6)
- `mcp_notebooklm_mcp_notebook_list`
- `mcp_notebooklm_mcp_notebook_create`
- `mcp_notebooklm_mcp_notebook_get`
- `mcp_notebooklm_mcp_notebook_describe`
- `mcp_notebooklm_mcp_notebook_rename`
- `mcp_notebooklm_mcp_notebook_delete`

### Sources (6)
- `mcp_notebooklm_mcp_source_add`
- `mcp_notebooklm_mcp_source_list_drive`
- `mcp_notebooklm_mcp_source_sync_drive`
- `mcp_notebooklm_mcp_source_delete`
- `mcp_notebooklm_mcp_source_describe`
- `mcp_notebooklm_mcp_source_get_content`

### Research (3)
- `mcp_notebooklm_mcp_research_start`
- `mcp_notebooklm_mcp_research_status`
- `mcp_notebooklm_mcp_research_import`

### Studio (3)
- `mcp_notebooklm_mcp_studio_create`
- `mcp_notebooklm_mcp_studio_status`
- `mcp_notebooklm_mcp_studio_delete`

### Autres (11)
- `mcp_notebooklm_mcp_download_artifact`
- `mcp_notebooklm_mcp_notebook_share_status`
- `mcp_notebooklm_mcp_notebook_share_public`
- `mcp_notebooklm_mcp_notebook_share_invite`
- `mcp_notebooklm_mcp_notebook_query`
- `mcp_notebooklm_mcp_chat_configure`
- `mcp_notebooklm_mcp_note`
- `mcp_notebooklm_mcp_export_artifact`
- `mcp_notebooklm_mcp_refresh_auth`
- `mcp_notebooklm_mcp_save_auth_tokens`
- `mcp_notebooklm_mcp_server_info`

## 🔄 Prochaines Étapes

1. **Redémarrer Claraverse** pour charger le skill mis à jour
2. **Utiliser un modèle autre que Gemini** (Claude, GPT-4)
3. **Tester avec une commande simple** : "Liste mes notebooks"
4. **Vérifier que l'agent appelle** `mcp_notebooklm_mcp_notebook_list`

## 💡 Conseils

### Pour l'Utilisateur
- Spécifier le modèle à utiliser (pas Gemini si erreur de capacité)
- Être explicite : "Utilise l'outil MCP mcp_notebooklm_mcp_notebook_list"

### Pour l'Agent
- Toujours vérifier les outils disponibles en premier
- Chercher les outils commençant par `mcp_notebooklm_mcp_`
- Ne jamais chercher de fichiers ou exécuter de CLI pour NotebookLM

## 📞 Support

Si le problème persiste :
1. Vérifier que le serveur MCP est bien configuré
2. Vérifier l'authentification NotebookLM
3. Redémarrer Claraverse
4. Essayer avec un autre modèle AI
5. Consulter les logs : `~/.notebooklm-mcp-cli/`
