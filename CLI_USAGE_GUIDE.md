# ✅ Guide d'Utilisation CLI NotebookLM dans Claraverse

## 🎯 Approche Correcte

Le skill NotebookLM utilise la **CLI `nlm`** via des commandes shell, **PAS les outils MCP**.

## 📝 Template de Commande

Toutes les commandes doivent suivre ce pattern :

```bash
# 1. Configurer l'environnement
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"

# 2. Exécuter la commande nlm
nlm <command> <args>
```

Ou en PowerShell :

```powershell
# 1. Configurer l'environnement
$env:PATH += ";C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
$env:PYTHONIOENCODING = "utf-8"

# 2. Exécuter la commande nlm
nlm <command> <args>
```

## 🚀 Exemples Pratiques

### Exemple 1 : Lister les Notebooks

**Demande utilisateur** : "Liste mes notebooks NotebookLM"

**Commande à exécuter** :
```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"
nlm notebook list
```

**Ou avec le helper script** :
```powershell
./scripts/notebooklm-helper.ps1 list-notebooks
```

### Exemple 2 : Créer un Notebook

**Demande utilisateur** : "Crée un notebook appelé 'Recherche IA'"

**Commande à exécuter** :
```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"
nlm notebook create "Recherche IA"
```

**Ou avec le helper script** :
```powershell
./scripts/notebooklm-helper.ps1 create-notebook "Recherche IA"
```

### Exemple 3 : Générer un Podcast

**Demande utilisateur** : "Génère un podcast sur ce notebook"

**Commandes à exécuter** :
```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"

# Générer le podcast
nlm audio create <notebook-id> --format deep_dive --confirm

# Vérifier le statut
nlm studio status <notebook-id>

# Télécharger quand prêt
nlm download audio <notebook-id> <artifact-id> --output podcast.mp3
```

## 🔧 Helper Script PowerShell

Le script `scripts/notebooklm-helper.ps1` simplifie l'utilisation :

### Commandes Disponibles

```powershell
# Afficher l'aide
./scripts/notebooklm-helper.ps1 help

# Lister les notebooks
./scripts/notebooklm-helper.ps1 list-notebooks

# Créer un notebook
./scripts/notebooklm-helper.ps1 create-notebook "Titre"

# Lancer une recherche
./scripts/notebooklm-helper.ps1 research "requête de recherche"

# Créer un podcast
./scripts/notebooklm-helper.ps1 create-audio <notebook-id>

# Créer une vidéo
./scripts/notebooklm-helper.ps1 create-video <notebook-id>

# Vérifier le statut
./scripts/notebooklm-helper.ps1 status <notebook-id>

# Diagnostiquer
./scripts/notebooklm-helper.ps1 doctor

# Vérifier la version
./scripts/notebooklm-helper.ps1 version
```

## ⚠️ Points Importants

### 1. Toujours Configurer l'Environnement

❌ **INCORRECT** :
```bash
nlm notebook list
```

✅ **CORRECT** :
```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"
nlm notebook list
```

### 2. Utiliser --confirm pour les Opérations Destructives

```bash
# Génération de contenu
nlm audio create <id> --confirm

# Suppression
nlm notebook delete <id> --confirm
nlm source delete <id> --confirm
```

### 3. Sauvegarder les IDs

Les commandes retournent des IDs importants :

```bash
# Créer un notebook → Sauvegarder notebook-id
nlm notebook create "Titre"
# Output: notebook_id: abc123...

# Lancer une recherche → Sauvegarder task-id
nlm research start "query" --notebook-id abc123
# Output: task_id: task456...

# Générer du contenu → Sauvegarder artifact-id
nlm audio create abc123 --confirm
# Puis vérifier le statut pour obtenir artifact-id
nlm studio status abc123
```

### 4. Vérifier l'Authentification

Avant toute opération :

```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
nlm login --check
```

Si expiré :
```bash
nlm login
```

## 📋 Workflows Complets

### Workflow : Créer un Podcast de Recherche

```bash
# Configuration
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"

# 1. Créer le notebook
NOTEBOOK_ID=$(nlm notebook create "AI Trends 2026" | grep -oP 'notebook_id: \K[^\s]+')

# 2. Lancer la recherche
TASK_ID=$(nlm research start "AI trends 2026" --notebook-id $NOTEBOOK_ID --mode deep | grep -oP 'task_id: \K[^\s]+')

# 3. Attendre la complétion
nlm research status $NOTEBOOK_ID

# 4. Importer les sources
nlm research import $NOTEBOOK_ID $TASK_ID

# 5. Générer le podcast
nlm audio create $NOTEBOOK_ID --format deep_dive --confirm

# 6. Vérifier le statut
nlm studio status $NOTEBOOK_ID

# 7. Télécharger (remplacer ARTIFACT_ID)
nlm download audio $NOTEBOOK_ID <ARTIFACT_ID> --output podcast.mp3
```

### Workflow : Analyser un Document

```bash
# Configuration
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"

# 1. Créer le notebook
NOTEBOOK_ID=$(nlm notebook create "Document Analysis" | grep -oP 'notebook_id: \K[^\s]+')

# 2. Ajouter le document (attendre le traitement)
nlm source add $NOTEBOOK_ID --file "/path/to/document.pdf" --wait

# 3. Poser des questions
nlm notebook query $NOTEBOOK_ID "Quels sont les points clés ?"

# 4. Générer un rapport
nlm report create $NOTEBOOK_ID --format "Briefing Doc" --confirm

# 5. Télécharger le rapport
nlm studio status $NOTEBOOK_ID
nlm download report $NOTEBOOK_ID <ARTIFACT_ID> --output report.md
```

## 🐛 Dépannage

### Erreur : "nlm: command not found"

**Solution** : Configurer le PATH
```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
```

### Erreur : "Cookies have expired"

**Solution** : Ré-authentifier
```bash
nlm login
```

### Erreur : Encodage Unicode

**Solution** : Configurer PYTHONIOENCODING
```bash
export PYTHONIOENCODING="utf-8"
```

### Erreur : "Rate limit exceeded"

**Solution** : Attendre (auto-retry jusqu'à 3 fois)

### Génération Longue

**Pas une erreur** : Audio/vidéo prend 1-5 minutes

**Solution** : Vérifier le statut périodiquement
```bash
nlm studio status <notebook-id>
```

## ✅ Checklist de Vérification

Avant d'exécuter des commandes NotebookLM :

- [ ] PATH configuré avec le chemin vers nlm
- [ ] PYTHONIOENCODING="utf-8" défini
- [ ] Authentification vérifiée (`nlm login --check`)
- [ ] Commande avec --confirm pour opérations destructives
- [ ] IDs sauvegardés pour opérations suivantes

## 📚 Ressources

- **Skill complet** : `skills/notebooklm/SKILL.md`
- **Helper script** : `scripts/notebooklm-helper.ps1`
- **Documentation CLI** : Exécuter `nlm --ai`
- **Guide d'intégration** : `docs/NOTEBOOKLM_INTEGRATION.md`
- **Setup guide** : `NOTEBOOKLM_SETUP.md`

## 🎉 Résumé

✅ **Utiliser la CLI `nlm`** via shell/bash
✅ **Configurer l'environnement** avant chaque commande
✅ **Utiliser le helper script** pour simplifier
✅ **Sauvegarder les IDs** pour les opérations suivantes
✅ **Vérifier l'authentification** régulièrement

❌ **Ne PAS utiliser les outils MCP** pour NotebookLM
❌ **Ne PAS oublier** de configurer PATH et PYTHONIOENCODING
