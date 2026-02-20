# Commandes E-audit

## Guide Complet des Commandes et Scripts

Ce document liste toutes les commandes disponibles pour développer, tester et déployer E-audit.

---

## 🚀 Développement

### Démarrer l'Application

#### Mode Développement (GUI)
```bash
npm start
# ou
npm run cli
```

#### Mode WebUI (Interface Web)
```bash
npm run webui
```

#### Mode WebUI avec Accès Distant
```bash
npm run webui:remote
```

#### Mode Production WebUI
```bash
npm run webui:prod
```

#### Mode Production WebUI avec Accès Distant
```bash
npm run webui:prod:remote
```

---

## 🔧 Configuration

### Réinitialiser le Mot de Passe
```bash
npm run resetpass
```

### Variables d'Environnement

#### Port du Serveur de Développement
```bash
# Option 1: Variable spécifique E-audit
EAUDIT_DEV_PORT=3001 npm start

# Option 2: Variable générique
DEV_SERVER_PORT=3001 npm start

# Option 3: Variable PORT
PORT=3001 npm start
```

#### Port du Logger
```bash
# Option 1: Variable spécifique E-audit
EAUDIT_LOGGER_PORT=9001 npm start

# Option 2: Variable générique
DEV_LOGGER_PORT=9001 npm start

# Option 3: Variable LOGGER_PORT
LOGGER_PORT=9001 npm start
```

---

## 📦 Build et Packaging

### Build Général
```bash
npm run package
```

### Build avec Electron Forge
```bash
npm run make
```

### Build avec Electron Builder
```bash
npm run dist
```

### Build par Plateforme

#### Windows
```bash
# Build Windows
npm run dist:win
# ou
npm run build-win
```

#### macOS
```bash
# Build macOS (ARM64 + x64)
npm run dist:mac
# ou
npm run build-mac

# Build macOS ARM64 uniquement
npm run build-mac:arm64

# Build macOS x64 uniquement
npm run build-mac:x64
```

#### Linux
```bash
# Build Linux (Debian)
npm run dist:linux
# ou
npm run build-deb
```

### Build Complet
```bash
# Build pour toutes les architectures macOS
npm run build
```

---

## 🧪 Tests

### Exécuter Tous les Tests
```bash
npm test
```

### Mode Watch (Tests Automatiques)
```bash
npm run test:watch
```

### Couverture de Code
```bash
npm run test:coverage
```

### Tests de Contrat
```bash
npm run test:contract
```

### Tests d'Intégration
```bash
npm run test:integration
```

---

## 🎨 Qualité du Code

### Linting

#### Vérifier le Code
```bash
npm run lint
```

#### Corriger Automatiquement
```bash
npm run lint:fix
```

### Formatage

#### Formater le Code
```bash
npm run format
```

#### Vérifier le Formatage
```bash
npm run format:check
```

---

## 🔄 Git Hooks

### Hooks Automatiques (via Husky)

#### Pre-commit
- Exécute automatiquement le linting et le formatage
- Vérifie les fichiers modifiés avant le commit

#### Commit-msg
- Valide le format des messages de commit

### Préparer les Hooks
```bash
npm run prepare
```

---

## 📝 Scripts Personnalisés

### Post-installation
```bash
# Exécuté automatiquement après npm install
npm run postinstall
```

---

## 🛠️ Outils de Développement

### Webpack

#### Configuration Principale
- `config/webpack/webpack.config.js` - Configuration du processus principal
- `config/webpack/webpack.renderer.config.js` - Configuration du renderer

### TypeScript

#### Vérification des Types
```bash
npx tsc --noEmit
```

#### Compilation
```bash
npx tsc
```

---

## 🐛 Débogage

### Mode Debug Electron
```bash
# Avec DevTools ouvert
npm start -- --inspect

# Avec breakpoint au démarrage
npm start -- --inspect-brk
```

### Logs de Développement
```bash
# Activer les logs détaillés
DEBUG=* npm start
```

### Désactiver le Rebuild Natif
```bash
FORGE_SKIP_NATIVE_REBUILD=true npm start
```

---

## 📊 Analyse et Optimisation

### Analyser la Taille du Bundle
```bash
# Ajouter à package.json:
"analyze": "webpack-bundle-analyzer .webpack/renderer/stats.json"

# Puis exécuter:
npm run analyze
```

### Profiling de Performance
```bash
# Avec React DevTools Profiler
npm start
# Puis ouvrir React DevTools dans l'application
```

---

## 🔐 Sécurité

### Audit de Sécurité
```bash
npm audit
```

### Corriger les Vulnérabilités
```bash
npm audit fix
```

### Audit Forcé
```bash
npm audit fix --force
```

---

## 📦 Gestion des Dépendances

### Installer une Nouvelle Dépendance
```bash
# Production
npm install <package-name>

# Développement
npm install --save-dev <package-name>
```

### Mettre à Jour les Dépendances
```bash
# Vérifier les mises à jour
npm outdated

# Mettre à jour toutes les dépendances
npm update

# Mettre à jour une dépendance spécifique
npm update <package-name>
```

### Nettoyer les Dépendances
```bash
# Supprimer node_modules
rm -rf node_modules

# Réinstaller
npm install
```

---

## 🚢 Déploiement

### Préparer la Release

#### 1. Vérifier la Version
```bash
# Vérifier la version actuelle
npm version

# Incrémenter la version
npm version patch  # 1.8.14 -> 1.8.15
npm version minor  # 1.8.14 -> 1.9.0
npm version major  # 1.8.14 -> 2.0.0
```

#### 2. Build de Production
```bash
# Windows
npm run build-win

# macOS
npm run build-mac

# Linux
npm run build-deb
```

#### 3. Tester le Build
```bash
# Installer et tester l'application buildée
# Windows: out/make/squirrel.windows/x64/E-audit-1.8.14 Setup.exe
# macOS: out/make/E-audit.dmg
# Linux: out/make/deb/x64/e-audit_1.8.14_amd64.deb
```

---

## 📋 Checklist de Release

### Avant la Release
- [ ] Tous les tests passent (`npm test`)
- [ ] Pas d'erreurs de linting (`npm run lint`)
- [ ] Code formaté (`npm run format`)
- [ ] Version mise à jour dans `package.json`
- [ ] CHANGELOG.md mis à jour
- [ ] Documentation à jour

### Build
- [ ] Build Windows réussi
- [ ] Build macOS réussi
- [ ] Build Linux réussi
- [ ] Taille des builds acceptable

### Tests Post-Build
- [ ] Installation réussie sur Windows
- [ ] Installation réussie sur macOS
- [ ] Installation réussie sur Linux
- [ ] Fonctionnalités principales testées
- [ ] Pas de régression

### Publication
- [ ] Tag Git créé
- [ ] Release GitHub créée
- [ ] Binaires uploadés
- [ ] Notes de version publiées

---

## 🔍 Commandes de Diagnostic

### Vérifier l'Environnement
```bash
# Version de Node.js
node --version

# Version de npm
npm --version

# Version d'Electron
npx electron --version

# Informations système
npm run env
```

### Nettoyer le Projet
```bash
# Supprimer les builds
rm -rf out .webpack

# Supprimer node_modules
rm -rf node_modules

# Supprimer le cache npm
npm cache clean --force

# Réinstallation complète
npm install
```

---

## 📚 Ressources Utiles

### Documentation
- [Electron](https://www.electronjs.org/docs)
- [Electron Forge](https://www.electronforge.io/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)

### Outils
- [Electron DevTools](https://www.electronjs.org/docs/latest/tutorial/devtools-extension)
- [React DevTools](https://react.dev/learn/react-developer-tools)

---

## 💡 Astuces

### Accélérer le Développement
```bash
# Désactiver le rebuild des modules natifs
FORGE_SKIP_NATIVE_REBUILD=true npm start

# Utiliser un port personnalisé
EAUDIT_DEV_PORT=3001 npm start
```

### Résoudre les Problèmes Courants
```bash
# Problème de cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Problème de modules natifs
npm rebuild

# Problème de permissions (Linux/macOS)
sudo chown -R $USER:$USER node_modules
```

---

**Dernière mise à jour: 20 février 2026**
**Version: 1.0**
