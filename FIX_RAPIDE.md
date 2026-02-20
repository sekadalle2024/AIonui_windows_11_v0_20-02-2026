# ⚡ Fix Rapide: Requêtes Complexes

## 🐛 Problème
Le chat ne comprend pas les requêtes complexes en français.

## ✅ Solution
Le code est déjà corrigé. **Redémarre le serveur**.

## 🚀 Action (30 secondes)

### Option 1: Script PowerShell
```powershell
.\scripts\start-notebooklm-chat.ps1
```

### Option 2: Commande Directe
```powershell
npx ts-node src/agents/notebooklm/start-chat-server.ts
```

## 🧪 Test Rapide (5 secondes)
```powershell
npx ts-node src/agents/notebooklm/test-complex-query.ts
```

## 💬 Exemple de Requête
```
Tache : envoie la requete suivante au notebook "Framework for Internal Audit and Cash Security Methodology" : "[Command] = programme de travail. [Processus] = controles des rapprochements bancaires". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json
```

## 📊 Résultat Attendu
```
📚 Found notebook: "Framework for Internal Audit..."
   ID: 283dac10-e991-4e24-83ec-17b1edc69c9d

💬 Query result:

📋 Etape mission - Programme
==================================================
  📊 TABLE 1
  ==================================================
  Etape de mission         : Programme de travail
  Norme                    : 13.6 Programme de travail
  [... tableaux formatés ...]
```

## ✅ Fonctionnalités
- ✅ Requêtes françaises: `envoie la requete`, `requête`
- ✅ Recherche fuzzy: tolère espaces, casse, titres partiels
- ✅ Score de similarité affiché (ex: 100% match)
- ✅ Formatage JSON → Tableaux
- ✅ Support multilingue (FR + EN)

## 📚 Documentation
- **[REPONSE_FINALE_REQUETES_COMPLEXES.md](./REPONSE_FINALE_REQUETES_COMPLEXES.md)** - Détails complets
- **[SOLUTION_REQUETES_COMPLEXES.md](./SOLUTION_REQUETES_COMPLEXES.md)** - Guide rapide
- **[NOTEBOOKLM_INDEX.md](./NOTEBOOKLM_INDEX.md)** - Tous les docs

---

**Status**: ✅ RÉSOLU  
**Action**: Redémarrer le serveur  
**Temps**: < 1 minute
