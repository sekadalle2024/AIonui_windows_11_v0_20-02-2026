# 📚 README - Intégration Scripts Claraverse → AIONUI

## 🎯 Vue d'ensemble

Ce projet contient l'intégration complète des scripts JavaScript du projet open source **Claraverse** dans le projet **AIONUI**. Les scripts ont été adaptés pour utiliser des sélecteurs CSS standard tout en conservant leurs fonctionnalités essentielles.

## 📦 Contenu du projet

### Scripts JavaScript (dans `public/`)

| Fichier | Description | Lignes |
|---------|-------------|--------|
| `menu-aionui.js` | Menu contextuel pour manipulation de tables | ~600 |
| `Flowise-aionui.js` | Traitement automatique des tables Flowise | ~350 |
| `Data-aionui.js` | Analyse de données avec pandas_agent | ~550 |

### Documentation (à la racine)

| Fichier | Description | Public |
|---------|-------------|--------|
| `INTEGRATION_SCRIPTS_CLARAVERSE_AIONUI.md` | Documentation technique complète | Développeurs |
| `GUIDE_DEMARRAGE_RAPIDE_SCRIPTS.md` | Guide utilisateur pratique | Utilisateurs |
| `COMPARAISON_CLARAVERSE_AIONUI.md` | Comparaison détaillée | Développeurs |
| `RESUME_INTEGRATION_COMPLETE.md` | Résumé complet du projet | Tous |
| `VERIFICATION_RAPIDE.md` | Checklist de vérification | Tous |
| `README_INTEGRATION_SCRIPTS.md` | Ce fichier | Tous |

## 🚀 Démarrage rapide

### 1. Vérification de l'installation

```bash
# Vérifier que les fichiers existent
ls public/menu-aionui.js
ls public/Flowise-aionui.js
ls public/Data-aionui.js
```

### 2. Démarrer l'application

```bash
# Selon votre configuration
npm start
# ou
npm run dev
```

### 3. Vérifier dans le navigateur

1. Ouvrir la console (`F12`)
2. Vérifier les messages d'initialisation
3. Tester: `AIONUITableMenu`, `AIONUIFlowise`, `AIONUIDataAgent`

**✅ Si tout fonctionne, passez à l'utilisation!**

## 📖 Documentation

### Pour les utilisateurs

**Commencez ici:** `GUIDE_DEMARRAGE_RAPIDE_SCRIPTS.md`
- Guide pratique d'utilisation
- Exemples concrets
- Dépannage

**Vérification:** `VERIFICATION_RAPIDE.md`
- Checklist d'installation
- Tests fonctionnels
- Résolution de problèmes

### Pour les développeurs

**Documentation technique:** `INTEGRATION_SCRIPTS_CLARAVERSE_AIONUI.md`
- Détails des adaptations
- API complète
- Configuration

**Comparaison:** `COMPARAISON_CLARAVERSE_AIONUI.md`
- Différences Claraverse/AIONUI
- Tableaux comparatifs
- Recommandations

**Résumé:** `RESUME_INTEGRATION_COMPLETE.md`
- Vue d'ensemble complète
- Statistiques du projet
- Évolutions futures

## 🎨 Fonctionnalités

### Menu contextuel (Clic droit sur une table)

- ✏️ **Édition des cellules** - Activer/désactiver l'édition
- 📋 **Lignes** - Insérer, dupliquer, supprimer
- 📊 **Colonnes** - Gérer les colonnes
- 🗃️ **Tables** - Copier, coller, supprimer

### Script Flowise (Automatique)

- Détecte les tables avec colonne "Flowise"
- Extrait le mot-clé dynamiquement
- Collecte les tables correspondantes
- Envoie vers endpoint n8n

### Script Data (Automatique)

- Détecte les tables avec colonne "Data"
- Collecte les groupes de tables
- Envoie vers pandas_agent
- Remplace avec les résultats

## ⌨️ Raccourcis clavier

| Raccourci | Action |
|-----------|--------|
| `Ctrl+E` | Activer l'édition |
| `Ctrl+Shift+↓` | Insérer une ligne |
| `Ctrl+Shift+→` | Insérer une colonne |
| `Ctrl+D` | Dupliquer une ligne |
| `Ctrl+C` | Copier la table |
| `Ctrl+Shift+P` | Coller la table |
| `Escape` | Fermer le menu |

## 🧪 Tests et API

### Dans la console du navigateur

```javascript
// Menu contextuel
AIONUITableMenu.init()

// Flowise
AIONUIFlowise.test()      // Test manuel
AIONUIFlowise.reset()     // Réinitialiser
AIONUIFlowise.scan()      // Scanner les tables

// Data
AIONUIDataAgent.test()              // Test manuel
AIONUIDataAgent.reset()             // Réinitialiser
AIONUIDataAgent.forceProcess(0)     // Forcer traitement
AIONUIDataAgent.findGroups('mot')   // Rechercher groupes
```

## 🔧 Configuration

### Endpoint n8n (Flowise)

Éditez `public/Flowise-aionui.js`:
```javascript
const CONFIG = {
  N8N_ENDPOINT_URL: "https://votre-url.com/webhook/htlm_processor",
  // ...
};
```

### Endpoint Pandas (Data)

Éditez `public/Data-aionui.js`:
```javascript
const CONFIG = {
  PANDAS_ENDPOINT_URL: "http://127.0.0.1:5000/pandas-agent/process-all-tables",
  // ...
};
```

## 📊 Structure du projet

```
AIONUI/
├── public/
│   ├── index.html              # Modifié (références aux scripts)
│   ├── menu-aionui.js          # Nouveau (menu contextuel)
│   ├── Flowise-aionui.js       # Nouveau (script Flowise)
│   └── Data-aionui.js          # Nouveau (script Data)
│
├── Documentation/
│   ├── INTEGRATION_SCRIPTS_CLARAVERSE_AIONUI.md
│   ├── GUIDE_DEMARRAGE_RAPIDE_SCRIPTS.md
│   ├── COMPARAISON_CLARAVERSE_AIONUI.md
│   ├── RESUME_INTEGRATION_COMPLETE.md
│   ├── VERIFICATION_RAPIDE.md
│   └── README_INTEGRATION_SCRIPTS.md (ce fichier)
│
└── [autres fichiers du projet AIONUI]
```

## 🎯 Différences avec Claraverse

### Sélecteurs CSS

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| Tables | Classes Tailwind spécifiques | `table` (standard) |
| Divs | Classes Tailwind Typography | `div` (standard) |
| Spécificité | Très spécifique | Générique |

### Fonctionnalités

| Claraverse | AIONUI |
|-----------|---------|
| 12 sections menu | 4 sections (simplifiées) |
| Fonctions audit avancées | Fonctions de base |
| Import/Export Excel/Word | Non inclus |

**Raison:** Simplification pour AIONUI, focus sur les fonctionnalités essentielles.

## 🐛 Dépannage

### Problème: Scripts ne se chargent pas

**Solutions:**
1. Vérifier que les fichiers existent dans `public/`
2. Vérifier `index.html` contient les références
3. Recharger avec `Ctrl+F5` (vide le cache)
4. Vérifier la console pour les erreurs

### Problème: Menu ne s'affiche pas

**Solutions:**
1. Vérifier que vous cliquez sur une **table**
2. Console: `AIONUITableMenu.init()`
3. Vérifier qu'il n'y a pas d'erreurs JS

### Problème: Tables non détectées

**Solutions:**
1. Vérifier que ce sont des éléments `<table>` HTML
2. Console: `document.querySelectorAll('table')`
3. Réinitialiser: `AIONUIFlowise.reset()` / `AIONUIDataAgent.reset()`

**Plus de détails:** Consultez `GUIDE_DEMARRAGE_RAPIDE_SCRIPTS.md` section "Dépannage"

## 📚 Ressources

### Documentation

- **Guide utilisateur:** `GUIDE_DEMARRAGE_RAPIDE_SCRIPTS.md`
- **Documentation technique:** `INTEGRATION_SCRIPTS_CLARAVERSE_AIONUI.md`
- **Comparaison:** `COMPARAISON_CLARAVERSE_AIONUI.md`
- **Vérification:** `VERIFICATION_RAPIDE.md`

### Projets source

- **Claraverse:** Projet open source GitHub (audit comptable)
- **AIONUI:** Projet open source GitHub (chatbot conversationnel)

## 🔮 Évolutions futures

### Court terme
- Personnalisation des sélecteurs CSS
- Adaptation des thèmes (clair/sombre)

### Moyen terme
- Réintégration sélective de fonctionnalités Claraverse
- Nouvelles fonctionnalités spécifiques AIONUI

### Long terme
- Optimisations de performance
- Système de plugins
- API étendue

## 🤝 Contribution

### Ajouter des fonctionnalités

1. Éditer les fichiers JS dans `public/`
2. Suivre la structure existante
3. Documenter les changements
4. Tester avec les API

### Signaler des bugs

1. Vérifier la console pour les erreurs
2. Tester avec les API de débogage
3. Consulter la documentation
4. Noter les étapes de reproduction

## 📝 Licence

Ce projet est basé sur:
- **Claraverse** - Projet open source (licence du projet source)
- **AIONUI** - Projet open source (licence du projet source)

## 👥 Crédits

- **Projet source:** Claraverse (GitHub)
- **Projet cible:** AIONUI (GitHub)
- **Adaptation:** Scripts adaptés pour AIONUI
- **Date:** 22 février 2026

## 📞 Support

### Documentation
- Consultez les fichiers de documentation
- Vérifiez les exemples dans les guides

### Tests
- Utilisez les API de test dans la console
- Vérifiez les logs pour le débogage

### Communauté
- Projet Claraverse sur GitHub
- Projet AIONUI sur GitHub

## ✅ Checklist de démarrage

- [ ] Lire ce README
- [ ] Vérifier l'installation (`VERIFICATION_RAPIDE.md`)
- [ ] Lire le guide utilisateur (`GUIDE_DEMARRAGE_RAPIDE_SCRIPTS.md`)
- [ ] Tester le menu contextuel
- [ ] Tester les API dans la console
- [ ] Créer une table Flowise de test
- [ ] Créer une table Data de test
- [ ] Consulter la documentation technique si nécessaire

## 🎉 Prêt à utiliser!

Les scripts sont installés et documentés. Commencez par:

1. **Vérifier:** `VERIFICATION_RAPIDE.md`
2. **Apprendre:** `GUIDE_DEMARRAGE_RAPIDE_SCRIPTS.md`
3. **Utiliser:** Clic droit sur une table!

---

**Version:** 1.0.0 AIONUI  
**Date:** 22 février 2026  
**Statut:** ✅ Complet et opérationnel

Bon travail avec AIONUI! 🚀
