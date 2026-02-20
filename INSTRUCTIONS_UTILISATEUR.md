# 🎯 Instructions Utilisateur - LangGraph NotebookLM

## ✅ Migration Terminée!

L'assistant NotebookLM a été migré vers **"LangGraph NotebookLM"** avec succès.

## 🚀 Comment Utiliser

### Étape 1: Redémarrer AIONUI

```powershell
# Arrêter AIONUI (Ctrl+C si en cours)
# Puis redémarrer:
$env:NODE_OPTIONS="--max-old-space-size=4096"; npm start
```

### Étape 2: Créer une Nouvelle Conversation

1. Ouvrir AIONUI
2. Cliquer sur "Nouvelle Conversation"
3. Sélectionner l'assistant **"LangGraph NotebookLM"** 🤖
4. Commencer à discuter!

## 💬 Exemples d'Utilisation

### Exemple 1: Lister les Notebooks

**Vous**:
```
liste mes notebooks
```

**Assistant**:
```
📚 Vos notebooks:
• AI Research 2026
  ID: abc123-...
  Sources: 3
  
• Quantum Computing
  ID: def456-...
  Sources: 5
```

### Exemple 2: Créer un Notebook

**Vous**:
```
crée un notebook "Recherche IA 2026"
```

**Assistant**:
```
✅ Notebook créé!
ID: abc123-...
💡 ID sauvegardé. Vous pouvez maintenant dire "génère un podcast" sans spécifier l'ID.
```

### Exemple 3: Recherche avec Fuzzy Search

**Vous**:
```
Tache : envoie la requete au notebook "Framework for I nternal Audit" : "programme de travail"
```

**Note**: Il y a un espace supplémentaire dans "I nternal"

**Assistant**:
```
📚 Notebook trouvé: "Framework for Internal Audit and Cash Security Methodology"
ID: 283dac10-e991-4e24-83ec-17b1edc69c9d
Score de correspondance: 78%

💬 Résultat de la requête:
[Tableau formaté avec les données du programme de travail]
```

### Exemple 4: Générer un Podcast

**Vous**:
```
génère un podcast
```

**Assistant**:
```
🎙️ Génération du podcast démarrée!
✓ Audio Overview en file d'attente
Format: deep_dive
```

### Exemple 5: Vérifier le Statut

**Vous**:
```
vérifie le statut
```

**Assistant**:
```
📊 Statut de génération:
✅ Audio: Terminé
⏳ Vidéo: En cours
❌ Rapport: Échec
```

## 🌟 Fonctionnalités Clés

### 1. Fuzzy Search 🔍

L'assistant tolère les erreurs de frappe et les espaces supplémentaires:

- ✅ "Framework for I nternal Audit" → Trouve "Framework for Internal Audit"
- ✅ "AI  Research" (double espace) → Trouve "AI Research"
- ✅ "Quantm Computing" (typo) → Trouve "Quantum Computing"

### 2. Support Multilingue 🌍

Parlez en français ou en anglais:

**Français**:
- "liste mes notebooks"
- "crée un notebook"
- "envoie la requete au notebook"

**Anglais**:
- "list my notebooks"
- "create notebook"
- "query notebook"

### 3. Context Awareness 🧠

L'assistant se souvient du dernier notebook:

```
Vous: "crée un notebook 'Test'"
Assistant: ✅ Notebook créé! ID: abc123

Vous: "génère un podcast"
Assistant: 🎙️ Génération pour le notebook abc123...
```

### 4. Formatage Intelligent 📊

Les réponses JSON sont automatiquement formatées en tableaux lisibles:

**JSON brut**:
```json
[
  {"no": "1", "tâche": "Contrôle bancaire"},
  {"no": "2", "tâche": "Rapprochement"}
]
```

**Formaté par l'assistant**:
```
| No | Tâche                |
|----|----------------------|
| 1  | Contrôle bancaire    |
| 2  | Rapprochement        |
```

## 📋 Commandes Disponibles

### Notebooks
- `liste mes notebooks` - Afficher tous les notebooks
- `crée un notebook "Titre"` - Créer un nouveau notebook

### Recherche
- `recherche "IA tendances 2026"` - Démarrer une recherche
- `cherche "informatique quantique"` - Même chose

### Génération de Contenu
- `génère un podcast` - Créer un podcast audio
- `crée une vidéo` - Créer une vidéo
- `génère un rapport` - Créer un rapport

### Requêtes
- `envoie la requete au notebook "Titre" : "question"` - Interroger un notebook
- `query notebook "Title" "question"` - Version anglaise

### Statut
- `vérifie le statut` - Vérifier l'état de génération
- `check status` - Version anglaise

### Aide
- `aide` - Afficher toutes les commandes
- `help` - Version anglaise

## 🔧 Dépannage

### Problème: L'assistant ne trouve pas un notebook

**Solution**: Utilisez le fuzzy search! L'assistant tolère les erreurs.

Si toujours pas trouvé:
1. Listez d'abord tous les notebooks: `liste mes notebooks`
2. Copiez le titre exact
3. Réessayez avec le titre exact

### Problème: Erreur d'authentification

**Solution**: Réauthentifiez-vous:
```bash
nlm login
```

### Problème: Commande non trouvée

**Solution**: Vérifiez que NotebookLM CLI est installé:
```bash
# Vérifier l'installation
nlm --version

# Si non installé
pip install notebooklm-mcp-cli
```

### Problème: Timeout

**Solution**: Les opérations NotebookLM peuvent prendre du temps.
- Attendez quelques minutes
- Vérifiez le statut: `vérifie le statut`

## 💡 Astuces

### Astuce 1: Utilisez le Context Awareness

Après avoir créé ou recherché un notebook, vous n'avez pas besoin de spécifier l'ID:

```
Vous: "crée un notebook 'IA 2026'"
Vous: "génère un podcast"  ← Pas besoin de l'ID!
Vous: "vérifie le statut"  ← Toujours le même notebook
```

### Astuce 2: Fuzzy Search Fonctionne Bien

Ne vous inquiétez pas des typos ou espaces:

```
✅ "Framework for I nternal Audit"
✅ "Framework  Audit" (espaces multiples)
✅ "Framework Audt" (typo)
```

### Astuce 3: Utilisez Votre Langue

Parlez naturellement en français ou en anglais:

```
✅ "envoie la requete au notebook..."
✅ "query notebook..."
✅ "liste mes notebooks"
✅ "list my notebooks"
```

### Astuce 4: Demandez de l'Aide

Si vous ne savez pas quoi faire:

```
Vous: "aide"
Assistant: [Liste complète des commandes]
```

## 📊 Comparaison Avant/Après

| Aspect | Avant | Après |
|--------|-------|-------|
| Nom | NotebookLM Agent | LangGraph NotebookLM |
| Fuzzy Search | ❌ | ✅ |
| Support Français | Limité | ✅ Complet |
| Context Awareness | ❌ | ✅ |
| Formatage JSON | Basique | ✅ Tableaux |
| Tolérance Erreurs | ❌ | ✅ |

## 🎉 Profitez!

L'assistant "LangGraph NotebookLM" est maintenant prêt à vous aider avec vos recherches NotebookLM!

**Questions?** Demandez simplement à l'assistant: `aide`

---

**Version**: 2.0.0  
**Date**: 2026-02-20  
**Status**: ✅ PRÊT À UTILISER
