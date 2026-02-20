# 🚀 START HERE - NotebookLM

## ⚡ Action Immédiate (30 secondes)

### Tu as un problème avec le chat?

**Solution**: Redémarre le serveur.

```powershell
.\scripts\start-notebooklm-chat.ps1
```

Puis ouvre: **http://localhost:3030**

---

## 📚 Documentation

### Besoin d'Aide?
1. **[FIX_RAPIDE.md](./FIX_RAPIDE.md)** - Solution en 30 secondes
2. **[README_NOTEBOOKLM_FINAL.md](./README_NOTEBOOKLM_FINAL.md)** - Guide complet
3. **[NOTEBOOKLM_INDEX.md](./NOTEBOOKLM_INDEX.md)** - Tous les docs (28+)

### Problème Spécifique?
- **Requêtes complexes**: [SOLUTION_REQUETES_COMPLEXES.md](./SOLUTION_REQUETES_COMPLEXES.md)
- **Chat serveur**: [NOTEBOOKLM_CHAT_FIX_COMPLETE.md](./NOTEBOOKLM_CHAT_FIX_COMPLETE.md)
- **Dépannage**: [TROUBLESHOOTING_MCP.md](./TROUBLESHOOTING_MCP.md)

---

## 🧪 Test Rapide (5 secondes)

```powershell
npx ts-node src/agents/notebooklm/test-complex-query.ts
```

Si ça fonctionne ✅, le serveur fonctionnera aussi!

---

## 💬 Exemple de Requête

```
Tache : envoie la requete suivante au notebook "Framework for Internal Audit and Cash Security Methodology" : "[Command] = programme de travail. [Processus] = controles des rapprochements bancaires". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json
```

---

## ✅ Fonctionnalités

- ✅ Requêtes françaises et anglaises
- ✅ Recherche fuzzy intelligente (tolère les espaces, casse, etc.)
- ✅ Score de similarité affiché
- ✅ Formatage JSON → Tableaux
- ✅ Temps d'exécution: <5 secondes

---

**Status**: ✅ RÉSOLU  
**Action**: Redémarrer le serveur  
**Temps**: < 30 secondes
