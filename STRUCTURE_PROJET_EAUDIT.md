# Structure du Projet E-audit

## 📁 Organisation Complète du Projet

Ce document présente la structure complète du projet E-audit avec des explications détaillées.

---

## 🌳 Arborescence Principale

```
E-audit/
├── 📁 .aionui/                    # Configuration AIONUI (legacy)
├── 📁 .claude/                    # Configuration Claude AI
├── 📁 .gemini/                    # Configuration Gemini AI
├── 📁 .github/                    # Configuration GitHub
├── 📁 .husky/                     # Git hooks
├── 📁 .kiro/                      # Configuration Kiro
├── 📁 .specify/                   # Templates de spécification
├── 📁 .vscode/                    # Configuration VS Code
├── 📁 .webpack/                   # Build Webpack
├── 📁 assistant/                  # Configurations des agents IA
├── 📁 config/                     # Configuration Webpack
├── 📁 docs/                       # Documentation
├── 📁 node_modules/               # Dépendances npm
├── 📁 public/                     # Fichiers statiques
│   ├── 📁 logo/                   # Logo de l'application
│   │   └── 📄 logo.jpg            # Logo principal
│   └── 📄 index.html              # ✨ Modifié: Titre "E-audit"
├── 📁 scripts/                    # Scripts utilitaires
├── 📁 skills/                     # Compétences des agents
├── 📁 src/                        # Code source
│   ├── 📁 adapter/                # Adaptateurs pour agents IA
│   ├── 📁 common/                 # Code partagé
│   └── 📁 renderer/               # Interface utilisateur
│       ├── 📁 assets/             # Ressources
│       │   ├── 📁 icons/          # ✨ Nouveau dossier
│       │   │   └── 📄 user-avatar.svg      # ✨ Avatar utilisateur
│       │   └── 📁 logos/          # Logos des agents
│       ├── 📁 components/         # Composants React
│       ├── 📁 messages/           # Composants de messages
│       │   ├── 📄 MessageList.tsx         # ✨ Modifié
│       │   └── 📄 MessagetText.tsx        # ✨ Modifié (avatars)
│       ├── 📁 pages/              # Pages de l'application
│       │   └── 📁 guid/
│       │       └── 📄 index.tsx           # ✨ Modifié
│       └── 📄 main.tsx            # ✨ Modifié
├── 📄 .env.notebooklm             # Variables d'environnement
├── 📄 .eslintignore               # Fichiers ignorés par ESLint
├── 📄 .eslintrc.json              # Configuration ESLint
├── 📄 .gitattributes              # Attributs Git
├── 📄 .gitignore                  # Fichiers ignorés par Git
├── 📄 .npmrc                      # Configuration npm
├── 📄 .prettierignore             # Fichiers ignorés par Prettier
├── 📄 .prettierrc.json            # Configuration Prettier
├── 📄 forge.config.ts             # ✨ Modifié: Config Electron
├── 📄 package.json                # ✨ Modifié: Métadonnées
├── 📄 package-lock.json           # Verrou des dépendances
├── 📄 tsconfig.json               # Configuration TypeScript
├── 📄 README.md                   # README original
├── 📄 README_EAUDIT.md            # ✨ Nouveau: README E-audit
├── 📄 MIGRATION_AIONUI_TO_EAUDIT.md    # ✨ Nouveau: Guide migration
├── 📄 GUIDE_VISUEL_EAUDIT.md      # ✨ Nouveau: Guide visuel
├── 📄 COMMANDES_EAUDIT.md         # ✨ Nouveau: Guide commandes
├── 📄 RESUME_MODIFICATIONS.md     # ✨ Nouveau: Résumé
├── 📄 INSTRUCTIONS_DEMARRAGE.md   # ✨ Nouveau: Instructions
└── 📄 STRUCTURE_PROJET_EAUDIT.md  # ✨ Nouveau: Ce fichier
```

---

## 📂 Détails des Dossiers Principaux

### 📁 src/renderer/ - Interface Utilisateur

```
src/renderer/
├── 📁 assets/                     # Ressources statiques
│   ├── 📁 icons/                  # ✨ Nouveau
│   │   └── user-avatar.svg        # Avatar bleu pour l'utilisateur
│   ├── 📁 logos/                  # Logos des agents IA
│   │   ├── gemini.svg
│   │   ├── claude.svg
│   │   └── ...
│   └── cowork.svg                 # Logo Cowork
│
├── 📁 components/                 # Composants réutilisables
│   ├── AgentModeSelector.tsx     # Sélecteur de mode agent
│   ├── FilePreview.tsx           # Prévisualisation de fichiers
│   ├── Markdown.tsx              # Rendu Markdown
│   ├── CollapsibleContent.tsx    # Contenu pliable
│   └── ...
│
├── 📁 context/                    # Contextes React
│   ├── AuthContext.tsx           # Authentification
│   ├── LayoutContext.tsx         # Layout
│   └── ThemeContext.tsx          # Thèmes
│
├── 📁 hooks/                      # Hooks personnalisés
│   ├── useCompositionInput.tsx   # Input avec composition
│   ├── useDragUpload.tsx         # Upload par glisser-déposer
│   └── usePasteService.tsx       # Service de collage
│
├── 📁 messages/                   # Composants de messages
│   ├── MessageList.tsx           # ✨ Liste des messages
│   ├── MessagetText.tsx          # ✨ Message texte avec avatars
│   ├── MessageToolGroup.tsx      # Groupe d'outils
│   ├── MessagePlan.tsx           # Message de plan
│   └── ...
│
├── 📁 pages/                      # Pages de l'application
│   ├── 📁 conversation/          # Pages de conversation
│   │   ├── 📁 gemini/            # Chat Gemini
│   │   ├── 📁 codex/             # Chat Codex
│   │   ├── 📁 openclaw/          # Chat OpenClaw
│   │   └── ...
│   ├── 📁 guid/                  # Page d'accueil
│   │   └── index.tsx             # ✨ Page principale
│   ├── 📁 settings/              # Pages de paramètres
│   └── 📁 login/                 # Page de connexion
│
├── 📁 services/                   # Services
│   └── FileService.ts            # Service de gestion de fichiers
│
├── 📁 theme/                      # Thèmes
│   └── colors.ts                 # Définition des couleurs
│
├── 📁 utils/                      # Utilitaires
│   ├── common.ts                 # Fonctions communes
│   ├── messageFiles.ts           # Gestion des fichiers de messages
│   └── ...
│
├── index.tsx                      # Point d'entrée
├── layout.tsx                     # Layout principal
├── main.tsx                       # ✨ Composant principal
├── router.tsx                     # Routeur
└── sider.tsx                      # Barre latérale
```

---

## 📁 assistant/ - Configurations des Agents

```
assistant/
├── 📁 audit-interne/              # Agent d'audit interne
│   ├── audit-interne.md          # Règles de l'agent
│   ├── audit-interne-skills.md   # Compétences
│   └── audit-interne.zh-CN.md    # Version chinoise
│
├── 📁 notebooklm/                 # Agent NotebookLM
│   ├── notebooklm.md
│   ├── notebooklm-skills.md
│   └── notebooklm.zh-CN.md
│
├── 📁 cowork/                     # Agent Cowork
├── 📁 pptx-generator/             # Générateur PPTX
├── 📁 pdf-to-ppt/                 # Convertisseur PDF vers PPT
└── ...                            # Autres agents
```

---

## 📁 config/ - Configuration Webpack

```
config/
└── 📁 webpack/
    ├── webpack.config.js          # Config processus principal
    └── webpack.renderer.config.js # Config renderer
```

---

## 📁 scripts/ - Scripts Utilitaires

```
scripts/
├── start-forge.js                 # Script de démarrage
├── build-with-builder.js          # Script de build
├── postinstall.js                 # Post-installation
├── setup-audit-mcp.ps1            # Setup MCP audit
└── notebooklm-helper.ps1          # Helper NotebookLM
```

---

## 📄 Fichiers de Configuration Principaux

### package.json ✨
```json
{
  "name": "E-audit",
  "productName": "E-audit",
  "version": "1.8.14",
  "author": {
    "name": "E-audit",
    "email": "service@e-audit.com"
  }
}
```

### forge.config.ts ✨
```typescript
{
  executableName: 'E-audit',
  win32metadata: {
    CompanyName: 'e-audit',
    ProductName: 'E-audit',
    OriginalFilename: 'E-audit.exe'
  }
}
```

### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "jsx": "react",
    "strict": true
  }
}
```

---

## 🎨 Fichiers de Style

### Thèmes
```
src/renderer/
├── theme/
│   ├── colors.ts                  # Définition des couleurs
│   └── ...
└── styles/
    ├── global.css                 # Styles globaux
    └── arco-override.css          # Override Arco Design
```

---

## 📚 Documentation

### Nouveaux Fichiers ✨
```
📄 README_EAUDIT.md                # Documentation principale
📄 MIGRATION_AIONUI_TO_EAUDIT.md  # Guide de migration
📄 GUIDE_VISUEL_EAUDIT.md         # Guide visuel
📄 COMMANDES_EAUDIT.md            # Guide des commandes
📄 RESUME_MODIFICATIONS.md        # Résumé des modifications
📄 INSTRUCTIONS_DEMARRAGE.md      # Instructions de démarrage
📄 STRUCTURE_PROJET_EAUDIT.md     # Ce fichier
```

### Documentation Existante
```
📄 README.md                       # README original
📄 NOTEBOOKLM_README.md           # Doc NotebookLM
📄 GUIDE_INTEGRATION_AUDIT_AGENT.md # Guide agent audit
📄 AGENT_AUDIT_SUCCES.md          # Succès agent audit
└── docs/                          # Autres documentations
```

---

## 🔧 Fichiers de Build

### Webpack
```
.webpack/
├── main/                          # Build processus principal
└── renderer/                      # Build renderer
```

### Output
```
out/
├── make/                          # Packages finaux
│   ├── squirrel.windows/         # Windows installer
│   ├── E-audit.dmg               # macOS installer
│   └── deb/                       # Linux package
└── E-audit-win32-x64/            # Build Windows
```

---

## 📦 Dépendances Principales

### Production
```json
{
  "react": "^19.1.0",
  "react-dom": "^19.1.0",
  "electron": "^37.3.1",
  "@arco-design/web-react": "^2.66.1",
  "@google/generative-ai": "^0.24.1",
  "@anthropic-ai/sdk": "^0.71.2"
}
```

### Développement
```json
{
  "typescript": "^5.8.3",
  "webpack": "^5.x",
  "@electron-forge/cli": "^7.8.1",
  "eslint": "^8.57.1",
  "prettier": "^3.6.2"
}
```

---

## 🎯 Fichiers Modifiés pour E-audit

### Configuration
- ✅ `package.json` - Métadonnées
- ✅ `forge.config.ts` - Config Electron
- ✅ `public/index.html` - Titre

### Code Source
- ✅ `src/renderer/main.tsx` - Licence
- ✅ `src/renderer/messages/MessagetText.tsx` - Avatars
- ✅ `src/renderer/messages/MessageList.tsx` - Licence
- ✅ `src/renderer/pages/guid/index.tsx` - Licence

### Nouveaux Fichiers
- ✅ `src/renderer/assets/icons/system-avatar.svg`
- ✅ `src/renderer/assets/icons/user-avatar.svg`
- ✅ 6 fichiers de documentation

---

## 🔍 Fichiers Importants à Connaître

### Pour le Développement
```
src/renderer/main.tsx              # Point d'entrée principal
src/renderer/router.tsx            # Configuration des routes
src/renderer/layout.tsx            # Layout de l'application
src/renderer/sider.tsx             # Barre latérale
```

### Pour les Messages
```
src/renderer/messages/MessageList.tsx      # Liste des messages
src/renderer/messages/MessagetText.tsx     # Message texte
src/renderer/messages/MessageToolGroup.tsx # Groupe d'outils
```

### Pour les Agents
```
src/common/presets/assistantPresets.ts     # Presets des agents
assistant/*/                                # Configurations
```

---

## 📊 Statistiques du Projet

### Taille du Code
- **Fichiers TypeScript**: ~200 fichiers
- **Fichiers React**: ~150 composants
- **Lignes de code**: ~50,000 lignes
- **Documentation**: ~2,000 lignes

### Dépendances
- **Production**: ~50 packages
- **Développement**: ~100 packages
- **Total**: ~150 packages

---

## 🎨 Organisation des Assets

### Images et Icônes
```
src/renderer/assets/
├── icons/                         # ✨ Avatars
│   └── user-avatar.svg            # 24x24px, bleu
├── logos/                         # Logos agents (16x16px)
│   ├── gemini.svg
│   ├── claude.svg
│   └── ...
└── cowork.svg                     # Logo spécial
```

### Fichiers Publics
```
public/
├── logo/
│   └── logo.jpg                   # ✨ Logo E-audit (utilisé dans le chat)
└── index.html                     # ✨ Titre "E-audit"
```

---

## 🚀 Points d'Entrée

### Développement
```
npm start
  ↓
scripts/start-forge.js
  ↓
forge.config.ts
  ↓
src/renderer/index.tsx
  ↓
src/renderer/main.tsx
```

### Production
```
npm run build-win
  ↓
scripts/build-with-builder.js
  ↓
forge.config.ts
  ↓
out/make/E-audit-Setup.exe
```

---

## 💡 Conseils de Navigation

### Trouver un Composant
```bash
# Rechercher par nom
find src/renderer -name "*Message*.tsx"

# Rechercher par contenu
grep -r "MessageText" src/renderer/
```

### Comprendre le Flux
```
1. index.tsx          # Point d'entrée
2. main.tsx           # Composant principal
3. router.tsx         # Routes
4. layout.tsx         # Layout
5. pages/guid/        # Page d'accueil
6. messages/          # Composants de messages
```

---

## 📝 Notes Importantes

### Fichiers à Ne Pas Modifier
- `node_modules/` - Dépendances
- `.webpack/` - Build Webpack
- `out/` - Output de build
- `package-lock.json` - Verrou des dépendances

### Fichiers à Personnaliser
- `public/logo/logo.jpg` - Logo de l'application
- `src/renderer/assets/icons/` - Avatars
- `assistant/` - Configurations des agents
- `src/renderer/theme/colors.ts` - Couleurs

---

**Dernière mise à jour: 20 février 2026**  
**Version: 1.0**
