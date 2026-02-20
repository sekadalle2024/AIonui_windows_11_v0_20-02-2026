# NotebookLM pour Claraverse - Guide Rapide 🚀

## 🎯 Qu'est-ce que c'est?

Un assistant intelligent pour NotebookLM intégré directement dans Claraverse. Créez des notebooks, lancez des recherches, générez des podcasts/vidéos/rapports avec du langage naturel simple.

## ✨ Fonctionnalités

- 📚 Gérer vos notebooks NotebookLM
- 🔍 Lancer des recherches sur n'importe quel sujet
- 🎙️ Générer des podcasts audio automatiquement
- 🎬 Créer des vidéos explicatives
- 📄 Générer des rapports et documents
- 💬 Interroger vos notebooks en langage naturel
- 🤖 Compréhension du langage naturel (Gemini CLI)

## 🚀 Démarrage Rapide

### 1. Prérequis

Assurez-vous que NotebookLM CLI est installé et authentifié:

```bash
# Vérifier l'installation
nlm --version

# Vérifier l'authentification
nlm login --check

# Si expiré, se ré-authentifier
nlm login
```

### 2. Démarrer Claraverse

```bash
$env:NODE_OPTIONS="--max-old-space-size=4096"
npm start
```

### 3. Utiliser l'Assistant

1. Dans Claraverse, ouvrir la liste des assistants
2. Sélectionner **"NotebookLM Agent"** 🤖
3. Commencer à chatter!

## 💬 Exemples de Commandes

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

## 🎯 Workflow Typique

```
1. You: create notebook 'Machine Learning Study'
   Agent: ✅ Notebook created! ID: abc123-...

2. You: research 'machine learning algorithms'
   Agent: 🔍 Research started! Notebook ID: abc123-...

3. You: check status
   Agent: 📊 Research completed!

4. You: generate podcast
   Agent: 🎙️ Podcast generation started!

5. You: check status
   Agent: 📊 Podcast ready for download!
```

## 🔧 Dépannage

### Authentication Expired

```bash
nlm login
```

### Gemini CLI Unavailable

L'assistant utilise automatiquement un fallback pattern matching. Vous verrez:
```
⚠️  Gemini CLI unavailable, using pattern matching
```

### Command Not Found

Assurez-vous que le PATH inclut Python Scripts:
```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
```

## 📊 Performance

- **Temps de réponse**: <5 secondes par commande
- **Fiabilité**: Très élevée (exécution CLI directe)
- **Pas de serveur**: Intégré dans le processus principal

## 📚 Documentation Complète

Pour plus de détails, consultez:

- **NOTEBOOKLM_INTEGRATION_COMPLETE.md** - Guide d'intégration complet
- **NOTEBOOKLM_PROJECT_SUMMARY.md** - Résumé du projet
- **src/agents/notebooklm/README.md** - Documentation technique

## 💡 Astuces

1. **Contexte de session**: Après avoir créé un notebook, vous pouvez dire "generate podcast" sans spécifier l'ID

2. **Langage naturel**: Parlez naturellement, l'assistant comprend:
   - "Can you list my notebooks?"
   - "I want to create a new notebook about AI"
   - "Generate a podcast for my last notebook"

3. **Commandes rapides**: Utilisez les prompts suggérés dans l'interface

4. **Vérifier le statut**: Toujours vérifier le statut avant de télécharger du contenu généré

## 🎉 C'est Tout!

L'assistant NotebookLM Agent est prêt à l'emploi. Commencez à créer, rechercher et générer du contenu!

---

**Questions?** Consultez la documentation complète ou tapez "help" dans le chat.
