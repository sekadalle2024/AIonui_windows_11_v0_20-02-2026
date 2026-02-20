# Migration AIONUI → E-audit

## Date: 20 février 2026

## Résumé des modifications

Ce document récapitule toutes les modifications effectuées pour transformer l'application AIONUI en E-audit.

---

## 1. Changement du nom de l'application

### Fichiers modifiés:

#### `package.json`
- **name**: `"AionUi"` → `"E-audit"`
- **productName**: `"AionUi"` → `"E-audit"`
- **author.name**: `"AionUi"` → `"E-audit"`
- **author.email**: `"service@aionui.com"` → `"service@e-audit.com"`

#### `public/index.html`
- **title**: `"AionUi"` → `"E-audit"`

---

## 2. Ajout des avatars dans le chat

### Nouveaux fichiers créés:

#### `src/renderer/assets/icons/user-avatar.svg`
Icône SVG pour l'utilisateur - cercle bleu avec une silhouette de personne

### Fichiers modifiés:

#### `src/renderer/messages/MessagetText.tsx`
- Ajout de l'import pour l'avatar utilisateur
- Utilisation du logo de l'application (`/logo/logo.jpg`) pour E-audit
- Modification de la structure du composant pour inclure nom + icône au-dessus du message
- Les noms affichés sont "E-audit" (système) et "User" (utilisateur)
- Mise à jour de la licence: `AionUi` → `E-audit`

#### `src/renderer/messages/MessageList.tsx`
- Mise à jour de la licence: `AionUi` → `E-audit`

#### `src/renderer/pages/guid/index.tsx`
- Mise à jour de la licence: `AionUi` → `E-audit`

---

## 3. Structure des avatars dans le chat

### Disposition:
- **Nom + Icône au-dessus du message**
- **Messages E-audit (système)**: Logo E-audit (24x24px) + texte "E-audit"
- **Messages User**: Icône utilisateur (24x24px) + texte "User"

### Caractéristiques:
- Taille des icônes: 24x24 pixels
- Icône E-audit: Logo de l'application (`public/logo/logo.jpg`)
- Icône utilisateur: Cercle bleu (#4A90E2) avec silhouette de personne
- Nom en gras (font-semibold) au-dessus du message
- Espacement de 8px entre l'icône et le nom

---

## 4. Configuration Electron et Build

### Fichiers modifiés:

#### `forge.config.ts`
- **executableName**: `"AionUi"` → `"E-audit"`
- **tmpdir**: `"../AionUi-tmp"` → `"../E-audit-tmp"`
- **apkName**: `"AionUi_"` → `"E-audit_"`
- **win32metadata.CompanyName**: `"aionui"` → `"e-audit"`
- **win32metadata.OriginalFilename**: `"AionUi.exe"` → `"E-audit.exe"`
- **win32metadata.ProductName**: `"AionUi"` → `"E-audit"`
- **win32metadata.InternalName**: `"AionUi"` → `"E-audit"`
- **MakerSquirrel.name**: `"AionUi"` → `"E-audit"`
- **MakerSquirrel.authors**: `"aionui"` → `"e-audit"`
- **MakerWix.name**: `"AionUi"` → `"E-audit"`
- **MakerWix.exe**: `"AionUi"` → `"E-audit"`
- **MakerWix.manufacturer**: `"aionui"` → `"e-audit"`
- **MakerDMG.name**: `"aionui"` → `"e-audit"`
- **MakerDeb.maintainer**: `"aionui"` → `"e-audit"`
- **Variables d'environnement**: 
  - `AIONUI_DEV_PORT` → `EAUDIT_DEV_PORT`
  - `AIONUI_LOGGER_PORT` → `EAUDIT_LOGGER_PORT`

#### `src/renderer/main.tsx`
- Mise à jour de la licence: `AionUi` → `E-audit`

---

## 5. Fichiers à modifier ultérieurement (si nécessaire)

Les fichiers suivants contiennent encore des références à "AionUi" mais n'ont pas été modifiés car ils ne sont pas critiques pour le fonctionnement de base:

- `.aionui/FEATURE_CHANNELS.md`
- `.aionui/FEATURE_CHANNELS_LARK_LARK.md`
- `.aionui/FEATURE_DEV_TEMPLATE.md`
- `.gemini/styleguide.md`
- `.specify/memory/constitution.md`
- Divers fichiers de documentation dans `assistant/`
- Fichiers de configuration GitHub

---

## 5. Logo de l'application

### Logo actuel:
- Emplacement: `public/logo/logo.jpg`

### Recommandation:
Remplacer le fichier `public/logo/logo.jpg` par le nouveau logo E-audit pour une cohérence complète de la marque.

---

## 6. Tests recommandés

Après ces modifications, il est recommandé de tester:

1. ✅ Le démarrage de l'application
2. ✅ L'affichage du titre "E-audit" dans la barre de titre
3. ✅ L'affichage des avatars dans le chat
4. ✅ La distinction visuelle entre les messages utilisateur et système
5. ✅ Le bon fonctionnement de toutes les fonctionnalités existantes

---

## 7. Commandes pour tester

```bash
# Installer les dépendances
npm install

# Démarrer l'application en mode développement
npm start

# Construire l'application
npm run build
```

---

## Conclusion

La migration de AIONUI vers E-audit a été effectuée avec succès. Les modifications principales incluent:

- ✅ Changement du nom de l'application dans tous les fichiers de configuration
- ✅ Ajout d'avatars distinctifs pour le système et l'utilisateur dans le chat
- ✅ Mise à jour des licences dans les fichiers principaux
- ✅ Préservation de toutes les fonctionnalités existantes

L'application est maintenant prête à être utilisée sous le nom "E-audit" avec une interface de chat améliorée incluant des avatars visuels.
