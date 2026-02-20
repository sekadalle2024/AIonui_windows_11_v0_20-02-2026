# NotebookLM MCP - Installation et Configuration

## ✅ Installation Complétée

Le serveur MCP NotebookLM a été installé avec succès dans le projet Claraverse.

### 📦 Package Installé

- **Package**: `notebooklm-mcp-cli` v0.3.4
- **CLI**: `nlm` (NotebookLM Command Line Interface)
- **MCP Server**: `notebooklm-mcp`
- **Compte authentifié**: ohada.finance@gmail.com

### 📁 Fichiers Créés

```
Claraverse/
├── .kiro/
│   └── settings/
│       └── mcp.json                    # Configuration MCP
├── docs/
│   └── NOTEBOOKLM_INTEGRATION.md       # Documentation complète
├── scripts/
│   └── notebooklm-helper.ps1           # Script d'aide PowerShell
├── skills/
│   └── notebooklm/
│       ├── SKILL.md                    # Guide expert pour agents
│       └── skill.json                  # Métadonnées du skill
├── .env.notebooklm                     # Variables d'environnement
└── NOTEBOOKLM_SETUP.md                 # Ce fichier
```

## 🚀 Démarrage Rapide

### 1. Vérifier l'installation

```powershell
# Ajouter au PATH (temporaire)
$env:PATH += ";C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
$env:PYTHONIOENCODING = "utf-8"

# Vérifier la version
nlm --version

# Vérifier l'authentification
nlm login --check
```

### 2. Utiliser le script d'aide

```powershell
# Afficher l'aide
.\scripts\notebooklm-helper.ps1 help

# Lister les notebooks
.\scripts\notebooklm-helper.ps1 list-notebooks

# Créer un notebook
.\scripts\notebooklm-helper.ps1 create-notebook "Mon Projet"

# Lancer une recherche
.\scripts\notebooklm-helper.ps1 research "intelligence artificielle"
```

### 3. Utiliser avec les agents IA

Les agents peuvent maintenant utiliser des commandes naturelles :

```
"Liste tous mes notebooks NotebookLM"
"Crée un nouveau notebook appelé 'Recherche IA'"
"Fais une recherche approfondie sur 'cloud computing'"
"Génère un podcast à partir de ce notebook"
"Crée un quiz de 10 questions sur ce sujet"
```

## 🔧 Configuration

### MCP Server

Le serveur MCP est configuré dans `.kiro/settings/mcp.json` :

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

### Variables d'Environnement

Définies dans `.env.notebooklm` :

- `PYTHONIOENCODING=utf-8` - Encodage pour Windows
- `NOTEBOOKLM_QUERY_TIMEOUT=120` - Timeout des requêtes
- `FASTMCP_LOG_LEVEL=ERROR` - Niveau de log

## 📚 Fonctionnalités Principales

### 1. Gestion des Notebooks
- ✅ Créer, lister, renommer, supprimer
- ✅ Obtenir des résumés IA
- ✅ Partager et collaborer

### 2. Gestion des Sources
- ✅ Ajouter URLs, texte, fichiers, Google Drive
- ✅ Synchroniser les sources Drive
- ✅ Obtenir le contenu et les résumés

### 3. Recherche
- ✅ Recherche rapide (~30s, ~10 sources)
- ✅ Recherche approfondie (~5min, ~40 sources)
- ✅ Recherche dans Google Drive

### 4. Génération de Contenu
- ✅ Podcasts audio (deep dive, brief, critique, debate)
- ✅ Vidéos explicatives
- ✅ Rapports (Briefing Doc, Study Guide, Blog Post)
- ✅ Flashcards et quiz
- ✅ Infographies et mind maps
- ✅ Diaporamas

### 5. Analyse IA
- ✅ Requêtes en langage naturel
- ✅ Configuration du chat
- ✅ Insights automatiques

## 🛠️ Commandes CLI Essentielles

```bash
# Authentification
nlm login
nlm login --check

# Notebooks
nlm notebook list
nlm notebook create "Titre"
nlm notebook get <id>

# Sources
nlm source add <id> --url "https://..."
nlm source add <id> --file "document.pdf"
nlm source list-drive <id>

# Recherche
nlm research start "requête" --mode fast
nlm research start "requête" --mode deep
nlm research status <id>

# Studio
nlm studio create <id> --type audio --confirm
nlm studio create <id> --type video --confirm
nlm studio create <id> --type report --confirm
nlm studio status <id>

# Téléchargement
nlm download audio <id> <artifact-id> --output podcast.mp3
nlm download video <id> <artifact-id> --output video.mp4

# Partage
nlm share public <id>
nlm share invite <id> user@example.com --role editor

# Système
nlm doctor
nlm --version
```

## 🔌 Outils MCP Disponibles (29 outils)

### Notebooks
- `notebook_list`, `notebook_create`, `notebook_get`
- `notebook_describe`, `notebook_rename`, `notebook_delete`

### Sources
- `source_add`, `source_list_drive`, `source_sync_drive`
- `source_delete`, `source_describe`, `source_get_content`

### Recherche
- `research_start`, `research_status`, `research_import`

### Studio
- `studio_create`, `studio_status`, `studio_delete`

### Téléchargement
- `download_artifact`

### Partage
- `notebook_share_status`, `notebook_share_public`, `notebook_share_invite`

### Chat
- `notebook_query`, `chat_configure`

### Notes
- `note` (create, list, update, delete)

### Export
- `export_artifact`

### Système
- `refresh_auth`, `save_auth_tokens`, `server_info`

## 📖 Documentation

- **Guide d'intégration**: `docs/NOTEBOOKLM_INTEGRATION.md`
- **Guide expert**: `skills/notebooklm/SKILL.md`
- **Script d'aide**: `scripts/notebooklm-helper.ps1`
- **CLI officielle**: [GitHub](https://github.com/jacob-bd/notebooklm-mcp-cli)

## 🐛 Dépannage

### Problème d'encodage Windows

```powershell
$env:PYTHONIOENCODING = "utf-8"
```

### Expiration des cookies

```bash
nlm login
```

### Vérifier l'installation

```bash
nlm doctor
```

### Mise à jour

```bash
pip install --upgrade notebooklm-mcp-cli
```

## ⚠️ Limitations

- **Limites de taux**: ~50 requêtes/jour (compte gratuit)
- **Expiration des cookies**: Ré-authentification toutes les 2-4 semaines
- **API non officielle**: Peut changer sans préavis
- **Temps de traitement**: La génération de contenu prend du temps

## 🎯 Prochaines Étapes

1. **Intégration UI**: Créer des composants React pour NotebookLM
2. **Workflows automatisés**: Implémenter des pipelines de recherche
3. **Gestion des profils**: Support multi-comptes
4. **Cache local**: Optimiser les performances
5. **Tests**: Ajouter des tests d'intégration

## 📞 Support

- **Issues GitHub**: [notebooklm-mcp-cli/issues](https://github.com/jacob-bd/notebooklm-mcp-cli/issues)
- **Documentation**: Voir `docs/NOTEBOOKLM_INTEGRATION.md`
- **Logs**: `~/.notebooklm-mcp-cli/`

## ✨ Exemples d'Utilisation

### Créer un podcast de recherche

```powershell
# Lancer une recherche
.\scripts\notebooklm-helper.ps1 research "tendances IA 2026"

# Obtenir l'ID du notebook créé
.\scripts\notebooklm-helper.ps1 list-notebooks

# Créer le podcast
.\scripts\notebooklm-helper.ps1 create-audio <notebook-id>

# Vérifier le statut
.\scripts\notebooklm-helper.ps1 status <notebook-id>
```

### Analyser un document

```bash
# Créer un notebook
nlm notebook create "Analyse Document"

# Ajouter le PDF
nlm source add <notebook-id> --file "document.pdf" --wait

# Poser des questions
nlm notebook query <notebook-id> "Quels sont les points clés ?"

# Générer un rapport
nlm studio create <notebook-id> --type report --confirm
```

### Créer du matériel d'étude

```bash
# Créer un notebook
nlm notebook create "Cours ML"

# Ajouter des sources
nlm source add <notebook-id> --url "https://cours-ml.com"

# Générer des flashcards
nlm studio create <notebook-id> --type flashcards --difficulty medium --confirm

# Générer un quiz
nlm studio create <notebook-id> --type quiz --question-count 10 --confirm
```

## 🎉 Installation Réussie !

Le serveur MCP NotebookLM est maintenant opérationnel dans Claraverse. Les agents peuvent commencer à utiliser toutes les fonctionnalités de NotebookLM via des commandes en langage naturel.

Pour toute question, consultez la documentation complète dans `docs/NOTEBOOKLM_INTEGRATION.md`.
