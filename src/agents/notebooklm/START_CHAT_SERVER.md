# 🚀 Démarrage du Serveur de Chat NotebookLM

## ✅ Le Problème est Résolu!

Le code a été corrigé pour supporter les requêtes complexes en français. Le serveur de chat doit simplement être redémarré pour utiliser la nouvelle version.

## 📋 Étapes de Démarrage

### 1. Arrêter le serveur actuel (si en cours d'exécution)

Appuyez sur `Ctrl+C` dans le terminal où le serveur tourne.

### 2. Démarrer le serveur de chat

```powershell
npx ts-node src/agents/notebooklm/start-chat-server.ts
```

### 3. Ouvrir le navigateur

Ouvrez: http://localhost:3030

## 🧪 Test Rapide

Pour tester sans démarrer le serveur:

```powershell
npx ts-node src/agents/notebooklm/test-chat-server.ts
```

## 💬 Exemples de Requêtes Supportées

### Requête Simple
```
list my notebooks
```

### Requête Complexe en Français
```
Tache : envoie la requete suivante au notebook "Framework for Internal Audit and Cash Security Methodology" : "[Command] = programme de travail. [Processus] = controles des rapprochements bancaires". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json
```

### Autres Exemples
```
create notebook "Test Notebook"
research "AI trends 2026"
query notebook "My Notebook" "What are the main findings?"
```

## ✨ Fonctionnalités

- ✅ Support des requêtes en français et anglais
- ✅ Recherche de notebooks par titre (exact ou partiel)
- ✅ Formatage automatique des réponses JSON en tableaux
- ✅ Détection intelligente des intentions
- ✅ Gestion de session (mémorisation du dernier notebook)

## 🔧 Dépannage

### Le serveur ne démarre pas

Vérifiez que le port 3030 n'est pas déjà utilisé:

```powershell
netstat -ano | findstr :3030
```

Si le port est utilisé, tuez le processus:

```powershell
taskkill /PID <PID> /F
```

### Les requêtes ne fonctionnent pas

1. Vérifiez que l'authentification NotebookLM est active:
```powershell
nlm login --check
```

2. Testez la CLI directement:
```powershell
nlm notebook list --json
```

3. Vérifiez les variables d'environnement:
```powershell
$env:PATH
$env:PYTHONIOENCODING
```

## 📚 Documentation

- [README Principal](./README.md)
- [Guide d'Intégration](./INTEGRATION_GUIDE.md)
- [Fix Requêtes Complexes](../../../NOTEBOOKLM_COMPLEX_QUERIES_FIX.md)

## 🎯 Prochaines Étapes

Une fois le serveur démarré:

1. Testez avec une requête simple: `list my notebooks`
2. Testez avec une requête complexe (voir exemples ci-dessus)
3. Vérifiez que les réponses sont formatées en tableaux
4. Profitez! 🎉
