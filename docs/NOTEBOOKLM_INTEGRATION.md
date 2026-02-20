# Intégration NotebookLM MCP dans Claraverse

## Vue d'ensemble

Ce document décrit l'intégration du serveur MCP NotebookLM dans le projet Claraverse, permettant aux agents conversationnels d'accéder aux fonctionnalités de Google NotebookLM.

## Installation

### Prérequis
- Python 3.14+
- pip installé
- Compte Google avec accès à NotebookLM

### Installation du package

```bash
pip install notebooklm-mcp-cli
```

Cette commande installe à la fois :
- `nlm` - Interface en ligne de commande
- `notebooklm-mcp` - Serveur MCP pour les agents IA

## Authentification

### Authentification automatique

```bash
nlm login
```

Cette commande :
1. Lance Chrome automatiquement
2. Vous permet de vous connecter à Google
3. Extrait les cookies d'authentification
4. Sauvegarde les credentials dans `~/.notebooklm-mcp-cli/profiles/default`

### Vérifier l'authentification

```bash
nlm login --check
```

### Gestion des profils

```bash
# Créer un profil pour un compte différent
nlm login --profile work

# Lister les profils
nlm login profile list

# Changer de profil par défaut
nlm login switch work
```

## Configuration MCP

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

## Fonctionnalités disponibles

### Gestion des notebooks

```bash
# Lister tous les notebooks
nlm notebook list

# Créer un nouveau notebook
nlm notebook create "Mon Projet de Recherche"

# Obtenir les détails d'un notebook
nlm notebook get <notebook-id>

# Renommer un notebook
nlm notebook rename <notebook-id> "Nouveau Nom"

# Supprimer un notebook
nlm notebook delete <notebook-id> --confirm
```

### Gestion des sources

```bash
# Ajouter une URL
nlm source add <notebook-id> --url "https://example.com/article"

# Ajouter du texte
nlm source add <notebook-id> --text "Contenu de mes notes" --title "Mes Notes"

# Ajouter un fichier local
nlm source add <notebook-id> --file "/path/to/document.pdf"

# Ajouter un document Google Drive
nlm source add <notebook-id> --drive <document-id> --doc-type doc

# Lister les sources
nlm source list-drive <notebook-id>

# Synchroniser les sources Drive
nlm source sync <source-id> --confirm
```

### Recherche et analyse

```bash
# Recherche web rapide (~30s, ~10 sources)
nlm research start "intelligence artificielle" --mode fast

# Recherche approfondie (~5min, ~40 sources)
nlm research start "quantum computing" --mode deep

# Recherche dans Google Drive
nlm research start "roadmap produit" --source drive

# Vérifier le statut de la recherche
nlm research status <notebook-id>

# Importer les sources trouvées
nlm research import <notebook-id> <task-id>
```

### Génération de contenu Studio

```bash
# Créer un podcast audio
nlm studio create <notebook-id> --type audio --format deep_dive --confirm

# Créer une vidéo explicative
nlm studio create <notebook-id> --type video --format explainer --confirm

# Créer un rapport
nlm studio create <notebook-id> --type report --format "Briefing Doc" --confirm

# Créer des flashcards
nlm studio create <notebook-id> --type flashcards --difficulty medium --confirm

# Créer un quiz
nlm studio create <notebook-id> --type quiz --question-count 10 --confirm

# Créer une infographie
nlm studio create <notebook-id> --type infographic --orientation landscape --confirm

# Créer un diaporama
nlm studio create <notebook-id> --type slide_deck --format detailed_deck --confirm

# Vérifier le statut de génération
nlm studio status <notebook-id>
```

### Téléchargement d'artefacts

```bash
# Télécharger un podcast audio
nlm download audio <notebook-id> <artifact-id> --output podcast.mp3

# Télécharger une vidéo
nlm download video <notebook-id> <artifact-id> --output video.mp4

# Télécharger un rapport
nlm download report <notebook-id> <artifact-id> --output report.md

# Télécharger un quiz
nlm download quiz <notebook-id> <artifact-id> --output quiz.json --format json
```

### Partage et collaboration

```bash
# Activer le lien public
nlm share public <notebook-id>

# Désactiver le lien public
nlm share public <notebook-id> --disable

# Inviter un collaborateur
nlm share invite <notebook-id> user@example.com --role editor

# Vérifier les paramètres de partage
nlm share status <notebook-id>
```

### Requêtes IA

```bash
# Poser une question sur le notebook
nlm notebook query <notebook-id> "Quels sont les points clés ?"

# Configurer le chat
nlm chat configure <notebook-id> --goal learning_guide --response-length longer
```

## Utilisation avec les agents IA

### Exemples de commandes en langage naturel

Une fois le MCP configuré, les agents peuvent utiliser des commandes naturelles :

- "Liste tous mes notebooks NotebookLM"
- "Crée un nouveau notebook appelé 'Recherche IA'"
- "Ajoute cette URL à mon notebook : https://example.com"
- "Fais une recherche approfondie sur 'cloud computing'"
- "Génère un podcast à partir de ce notebook"
- "Crée un quiz de 10 questions sur ce sujet"
- "Partage ce notebook publiquement"

### Outils MCP disponibles

Le serveur MCP expose 29 outils :

1. **Notebooks** : `notebook_list`, `notebook_create`, `notebook_get`, `notebook_describe`, `notebook_rename`, `notebook_delete`
2. **Sources** : `source_add`, `source_list_drive`, `source_sync_drive`, `source_delete`, `source_describe`, `source_get_content`
3. **Recherche** : `research_start`, `research_status`, `research_import`
4. **Studio** : `studio_create`, `studio_status`, `studio_delete`
5. **Téléchargement** : `download_artifact`
6. **Partage** : `notebook_share_status`, `notebook_share_public`, `notebook_share_invite`
7. **Chat** : `notebook_query`, `chat_configure`
8. **Notes** : `note` (create, list, update, delete)
9. **Export** : `export_artifact`
10. **Authentification** : `refresh_auth`, `save_auth_tokens`
11. **Système** : `server_info`

## Dépannage

### Problème d'encodage Windows

Si vous rencontrez des erreurs d'encodage, définissez la variable d'environnement :

```bash
$env:PYTHONIOENCODING = "utf-8"
```

### Expiration des cookies

Les cookies expirent après 2-4 semaines. Pour rafraîchir :

```bash
nlm login
```

### Vérifier l'installation

```bash
# Vérifier la version
nlm --version

# Diagnostiquer les problèmes
nlm doctor

# Vérifier l'authentification
nlm login --check
```

### Mise à jour

```bash
pip install --upgrade notebooklm-mcp-cli
```

## Limitations

- **Limites de taux** : Le compte gratuit a ~50 requêtes/jour
- **Support non officiel** : Utilise des API internes qui peuvent changer
- **Expiration des cookies** : Nécessite une ré-authentification toutes les 2-4 semaines

## Ressources

- [Documentation CLI complète](https://github.com/jacob-bd/notebooklm-mcp-cli/blob/main/docs/CLI_GUIDE.md)
- [Guide MCP](https://github.com/jacob-bd/notebooklm-mcp-cli/blob/main/docs/MCP_GUIDE.md)
- [Guide d'authentification](https://github.com/jacob-bd/notebooklm-mcp-cli/blob/main/docs/AUTHENTICATION.md)
- [Référence API](https://github.com/jacob-bd/notebooklm-mcp-cli/blob/main/docs/API_REFERENCE.md)

## Intégration dans Claraverse

### Architecture

```
Claraverse (Electron + React)
    ↓
Agent conversationnel
    ↓
MCP Server (notebooklm-mcp)
    ↓
NotebookLM API (Google)
```

### Prochaines étapes

1. Intégrer les outils MCP dans l'interface utilisateur de Claraverse
2. Créer des composants React pour afficher les notebooks et sources
3. Ajouter des boutons d'action pour générer du contenu Studio
4. Implémenter la gestion des profils utilisateur
5. Créer des workflows automatisés pour la recherche et l'analyse

## Support

Pour toute question ou problème :
- Ouvrir une issue sur [GitHub](https://github.com/jacob-bd/notebooklm-mcp-cli/issues)
- Consulter la documentation officielle
- Vérifier les logs dans `~/.notebooklm-mcp-cli/`
