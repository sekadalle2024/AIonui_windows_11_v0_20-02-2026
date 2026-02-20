# E-audit

## Application de Chat IA pour l'Audit

E-audit est une application de bureau moderne qui transforme votre agent IA en ligne de commande en une interface de chat efficace et intuitive.

---

## 🎯 Caractéristiques principales

### Interface de Chat Améliorée
- **Avatars distinctifs**: Icônes visuelles pour différencier facilement les messages du système et de l'utilisateur
  - 🟢 Avatar système (assistant): Cercle vert avec visage souriant
  - 🔵 Avatar utilisateur: Cercle bleu avec silhouette de personne
- **Design moderne**: Interface épurée et professionnelle
- **Responsive**: S'adapte à toutes les tailles d'écran

### Agents IA Intégrés
- **Audit Interne LangGraph**: Agent spécialisé pour la génération de programmes de travail d'audit
- **NotebookLM**: Assistant avancé avec recherche floue et validation JSON
- **Gemini, Claude, Codex**: Support de multiples agents IA
- **Agents personnalisés**: Créez vos propres agents avec des compétences spécifiques

### Fonctionnalités Avancées
- **Gestion de fichiers**: Glissez-déposez des fichiers dans le chat
- **Prévisualisation**: Visualisez les documents PDF, images, et plus
- **Historique des conversations**: Organisé par workspace
- **Mode YOLO**: Exécution automatique des commandes sans confirmation
- **Multi-langues**: Support de l'anglais, français, chinois

---

## 🚀 Installation

### Prérequis
- Node.js 18+ 
- npm ou yarn

### Installation des dépendances
```bash
npm install
```

---

## 💻 Utilisation

### Mode Développement
```bash
npm start
```

### Mode Production
```bash
npm run webui:prod
```

### Construction de l'application
```bash
# Windows
npm run build-win

# macOS
npm run build-mac

# Linux
npm run build-deb
```

---

## 🎨 Personnalisation

### Thèmes
E-audit supporte les thèmes clair et sombre. Changez de thème dans les paramètres.

### Agents Personnalisés
Créez vos propres agents dans le dossier `assistant/` avec:
- Un fichier de règles (`.md`)
- Un fichier de compétences optionnel (`-skills.md`)
- Une configuration dans `assistantPresets.ts`

---

## 📁 Structure du Projet

```
E-audit/
├── src/
│   ├── renderer/          # Interface utilisateur React
│   │   ├── assets/        # Images, icônes, logos
│   │   ├── components/    # Composants réutilisables
│   │   ├── messages/      # Composants de messages du chat
│   │   └── pages/         # Pages de l'application
│   ├── adapter/           # Adaptateurs pour les agents IA
│   └── common/            # Code partagé
├── assistant/             # Configurations des agents
├── public/                # Fichiers statiques
└── config/                # Configuration Webpack
```

---

## 🔧 Configuration

### Variables d'Environnement
- `EAUDIT_DEV_PORT`: Port du serveur de développement (défaut: 3000)
- `EAUDIT_LOGGER_PORT`: Port du logger (défaut: 9000)

### Fichiers de Configuration
- `package.json`: Métadonnées de l'application
- `forge.config.ts`: Configuration Electron Forge
- `tsconfig.json`: Configuration TypeScript

---

## 🤝 Contribution

Les contributions sont les bienvenues! Pour contribuer:

1. Forkez le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Poussez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

---

## 📝 Licence

Copyright 2025 E-audit (e-audit.com)

Licensed under the Apache License, Version 2.0

---

## 📧 Contact

E-audit - service@e-audit.com

---

## 🙏 Remerciements

E-audit est basé sur le projet open source AionUi, avec des améliorations spécifiques pour l'audit et une interface utilisateur modernisée.

---

## 📚 Documentation Supplémentaire

- [Guide de Migration](./MIGRATION_AIONUI_TO_EAUDIT.md) - Détails sur la transformation de AionUi en E-audit
- [Guide d'Intégration de l'Agent Audit](./GUIDE_INTEGRATION_AUDIT_AGENT.md) - Configuration de l'agent d'audit interne
- [Documentation NotebookLM](./NOTEBOOKLM_README.md) - Utilisation de l'agent NotebookLM

---

## 🐛 Problèmes Connus

Consultez la section [Issues](https://github.com/votre-repo/e-audit/issues) pour les problèmes connus et les solutions.

---

## 🔄 Mises à Jour

### Version 1.8.14 (20 février 2026)
- ✅ Migration de AionUi vers E-audit
- ✅ Ajout d'avatars dans le chat
- ✅ Mise à jour de toutes les configurations
- ✅ Amélioration de l'interface utilisateur

---

**Développé avec ❤️ pour simplifier l'audit avec l'IA**
