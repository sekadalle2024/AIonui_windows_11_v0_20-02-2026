# 🚀 Instructions de Démarrage - E-audit

## Bienvenue dans E-audit!

Ce guide vous aidera à démarrer rapidement avec votre nouvelle application E-audit.

---

## ⚡ Démarrage Rapide (3 étapes)

### 1. Installer les Dépendances
```bash
npm install
```
⏱️ Temps estimé: 2-5 minutes

### 2. Démarrer l'Application
```bash
npm start
```
⏱️ Temps de démarrage: 10-30 secondes

### 3. Vérifier les Changements
- ✅ Le titre de la fenêtre affiche "E-audit"
- ✅ Les avatars sont visibles dans le chat
- ✅ Avatar vert 🟢 pour le système
- ✅ Avatar bleu 🔵 pour l'utilisateur

---

## 📋 Prérequis

### Logiciels Requis
- **Node.js**: Version 18 ou supérieure
- **npm**: Version 8 ou supérieure
- **Git**: Pour le contrôle de version (optionnel)

### Vérifier les Versions
```bash
node --version    # Doit afficher v18.x.x ou supérieur
npm --version     # Doit afficher 8.x.x ou supérieur
```

### Installer Node.js (si nécessaire)
- Windows: https://nodejs.org/
- macOS: `brew install node`
- Linux: `sudo apt install nodejs npm`

---

## 🎯 Première Utilisation

### Étape 1: Cloner ou Ouvrir le Projet
```bash
# Si vous clonez depuis Git
git clone <votre-repo>
cd e-audit

# Ou simplement ouvrir le dossier existant
cd /chemin/vers/e-audit
```

### Étape 2: Installation
```bash
# Installer toutes les dépendances
npm install

# En cas d'erreur, essayer:
npm install --legacy-peer-deps
```

### Étape 3: Configuration (Optionnel)
```bash
# Créer un fichier .env si nécessaire
cp .env.example .env

# Éditer les variables d'environnement
# EAUDIT_DEV_PORT=3000
# EAUDIT_LOGGER_PORT=9000
```

### Étape 4: Lancement
```bash
# Mode développement
npm start

# Ou mode WebUI
npm run webui
```

---

## 🎨 Vérifier les Nouveautés

### 1. Titre de l'Application
- Ouvrez l'application
- Vérifiez que le titre affiche **"E-audit"**

### 2. Avatars dans le Chat
- Envoyez un message
- Vérifiez l'avatar bleu 🔵 à droite
- Recevez une réponse
- Vérifiez l'avatar vert 🟢 à gauche

### 3. Interface Générale
- Navigation fluide
- Toutes les fonctionnalités fonctionnent
- Pas d'erreurs dans la console

---

## 🔧 Modes de Lancement

### Mode Développement (Recommandé pour les Tests)
```bash
npm start
```
- Rechargement automatique
- DevTools activés
- Logs détaillés

### Mode Production
```bash
npm run webui:prod
```
- Performance optimisée
- Pas de rechargement automatique
- Logs minimaux

### Mode WebUI avec Accès Distant
```bash
npm run webui:remote
```
- Accessible depuis d'autres appareils
- Utile pour les tests mobiles

---

## 📱 Tester les Fonctionnalités

### Test 1: Envoi de Message
1. Ouvrez l'application
2. Tapez un message dans le chat
3. Appuyez sur Entrée ou cliquez sur Envoyer
4. ✅ Vérifiez l'avatar bleu à droite

### Test 2: Réception de Réponse
1. Attendez la réponse de l'assistant
2. ✅ Vérifiez l'avatar vert à gauche
3. ✅ Vérifiez que le message est lisible

### Test 3: Fonctionnalités Existantes
1. Testez la création d'un nouveau chat
2. Testez l'upload de fichiers
3. Testez les paramètres
4. ✅ Tout doit fonctionner normalement

---

## 🐛 Résolution de Problèmes

### Problème: npm install échoue
```bash
# Solution 1: Nettoyer le cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Solution 2: Utiliser legacy-peer-deps
npm install --legacy-peer-deps

# Solution 3: Vérifier Node.js
node --version  # Doit être >= 18
```

### Problème: L'application ne démarre pas
```bash
# Solution 1: Vérifier les logs
npm start 2>&1 | tee startup.log

# Solution 2: Nettoyer les builds
rm -rf .webpack out
npm start

# Solution 3: Réinstaller
rm -rf node_modules
npm install
npm start
```

### Problème: Les avatars ne s'affichent pas
```bash
# Solution 1: Vérifier les fichiers SVG
ls -la src/renderer/assets/icons/
# Doit afficher: system-avatar.svg et user-avatar.svg

# Solution 2: Rebuild
npm run build
npm start

# Solution 3: Vérifier la console
# Ouvrir DevTools (F12) et chercher les erreurs
```

### Problème: Port déjà utilisé
```bash
# Solution: Utiliser un port différent
EAUDIT_DEV_PORT=3001 npm start
```

---

## 📚 Documentation Disponible

### Guides Principaux
1. **README_EAUDIT.md** - Documentation complète
2. **RESUME_MODIFICATIONS.md** - Résumé des changements
3. **COMMANDES_EAUDIT.md** - Toutes les commandes

### Guides Techniques
1. **MIGRATION_AIONUI_TO_EAUDIT.md** - Détails de la migration
2. **GUIDE_VISUEL_EAUDIT.md** - Guide visuel

### Lire la Documentation
```bash
# Lire le README
cat README_EAUDIT.md

# Lire le résumé
cat RESUME_MODIFICATIONS.md

# Voir les commandes
cat COMMANDES_EAUDIT.md
```

---

## 🎓 Tutoriel Complet

### Scénario: Premier Lancement Complet

#### 1. Préparation (5 minutes)
```bash
# Ouvrir le terminal
cd /chemin/vers/e-audit

# Vérifier Node.js
node --version

# Installer les dépendances
npm install
```

#### 2. Lancement (1 minute)
```bash
# Démarrer l'application
npm start

# Attendre le message:
# "Webpack compilation complete"
```

#### 3. Test de Base (2 minutes)
```bash
# Dans l'application:
# 1. Vérifier le titre "E-audit"
# 2. Envoyer un message: "Bonjour"
# 3. Vérifier l'avatar bleu 🔵
# 4. Attendre la réponse
# 5. Vérifier l'avatar vert 🟢
```

#### 4. Test Avancé (5 minutes)
```bash
# Dans l'application:
# 1. Créer un nouveau chat
# 2. Uploader un fichier
# 3. Tester les paramètres
# 4. Changer de thème (clair/sombre)
# 5. Vérifier l'historique
```

---

## 🚀 Aller Plus Loin

### Build de Production
```bash
# Windows
npm run build-win

# macOS
npm run build-mac

# Linux
npm run build-deb
```

### Personnalisation
```bash
# Modifier les couleurs des avatars
# Éditer: src/renderer/assets/icons/system-avatar.svg
# Éditer: src/renderer/assets/icons/user-avatar.svg

# Changer le logo
# Remplacer: public/logo/logo.jpg
```

### Développement
```bash
# Activer le mode debug
DEBUG=* npm start

# Linting
npm run lint

# Tests
npm test
```

---

## ✅ Checklist de Vérification

### Installation
- [ ] Node.js installé (v18+)
- [ ] npm installé (v8+)
- [ ] Dépendances installées (`npm install`)
- [ ] Pas d'erreurs d'installation

### Lancement
- [ ] Application démarre sans erreur
- [ ] Titre affiche "E-audit"
- [ ] Interface se charge correctement
- [ ] Pas d'erreurs dans la console

### Fonctionnalités
- [ ] Envoi de messages fonctionne
- [ ] Avatars s'affichent correctement
- [ ] Avatar bleu pour l'utilisateur
- [ ] Avatar vert pour le système
- [ ] Upload de fichiers fonctionne
- [ ] Paramètres accessibles
- [ ] Historique fonctionne

### Performance
- [ ] Démarrage rapide (<30s)
- [ ] Interface réactive
- [ ] Pas de lag
- [ ] Mémoire stable

---

## 💡 Conseils

### Pour le Développement
1. Utilisez `npm start` pour le développement
2. Gardez la console DevTools ouverte (F12)
3. Rechargez avec Ctrl+R si nécessaire
4. Utilisez `npm run lint` régulièrement

### Pour la Production
1. Testez d'abord en mode dev
2. Buildez avec `npm run build-win/mac/deb`
3. Testez le build avant distribution
4. Gardez une copie de backup

### Pour le Débogage
1. Vérifiez toujours la console
2. Lisez les messages d'erreur complets
3. Consultez la documentation
4. Nettoyez le cache si nécessaire

---

## 🎉 Félicitations!

Vous avez maintenant E-audit opérationnel avec:
- ✅ Interface modernisée
- ✅ Avatars dans le chat
- ✅ Toutes les fonctionnalités
- ✅ Documentation complète

**Profitez de votre nouvelle application E-audit!**

---

## 📞 Besoin d'Aide?

### Ressources
- **Documentation**: Consultez les fichiers .md
- **Commandes**: Voir `COMMANDES_EAUDIT.md`
- **Problèmes**: Voir section "Résolution de Problèmes"

### Contact
- Email: service@e-audit.com
- Documentation: Fichiers .md dans le projet

---

**Dernière mise à jour: 20 février 2026**  
**Version: 1.0**  
**Bon développement! 🚀**
