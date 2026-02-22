# Intégration des Scripts Claraverse dans AIONUI

## 📋 Résumé de l'intégration

Les scripts JavaScript du projet Claraverse ont été adaptés et intégrés dans le projet AIONUI avec les modifications suivantes:

### ✅ Fichiers créés

1. **public/menu-aionui.js** - Menu contextuel pour les tables
2. **public/Flowise-aionui.js** - Script de traitement des tables Flowise
3. **public/Data-aionui.js** - Script d'analyse de données

### ✅ Fichiers modifiés

1. **public/index.html** - Ajout des références aux scripts

## 🔧 Adaptations effectuées

### 1. Sélecteurs CSS adaptés pour AIONUI

**Claraverse (sélecteurs spécifiques):**
```javascript
SELECTORS: {
  CHAT_TABLES: "table.min-w-full.border.border-gray-200.dark\\:border-gray-700.rounded-lg",
  PARENT_DIV: "div.prose.prose-base.dark\\:prose-invert.max-w-none",
  OVERFLOW_CONTAINER: "div.overflow-x-auto.my-4",
}
```

**AIONUI (sélecteurs standard):**
```javascript
SELECTORS: {
  CHAT_TABLES: "table",  // Toutes les tables
  PARENT_DIV: "div",     // Divs parentes standard
  OVERFLOW_CONTAINER: "div",
}
```

### 2. Classes CSS adaptées

- Claraverse: `n8n-processed`, `data-processed`
- AIONUI: `aionui-flowise-processed`, `aionui-data-processed`, `aionui-menu-processed`

### 3. API globales renommées

- `window.DataAgent` → `window.AIONUIDataAgent`
- `window.FlowiseAgent` → `window.AIONUIFlowise`
- Nouveau: `window.AIONUITableMenu`

## 📦 Fonctionnalités intégrées

### Menu contextuel (menu-aionui.js)

**Fonctionnalités:**
- ✏️ Édition des cellules (activation/désactivation)
- 📋 Gestion des lignes (insertion, duplication, suppression, effacement)
- 📊 Gestion des colonnes (insertion, duplication, vidage, suppression)
- 🗃️ Gestion des tables (copie, collage, suppression)

**Raccourcis clavier:**
- `Ctrl+E` - Activer l'édition
- `Ctrl+Shift+↓` - Insérer une ligne
- `Ctrl+Shift+→` - Insérer une colonne
- `Ctrl+D` - Dupliquer une ligne
- `Ctrl+C` - Copier la table
- `Ctrl+Shift+P` - Coller la table
- `Escape` - Fermer le menu

**Utilisation:**
- Clic droit sur une table pour ouvrir le menu contextuel
- Clic sur une cellule pour la sélectionner
- Menu accordéon avec sections repliables

### Script Flowise (Flowise-aionui.js)

**Fonctionnalités:**
- Détecte les tables avec colonne "Flowise"
- Extrait dynamiquement le mot-clé de la table
- Collecte les tables correspondantes basées sur le mot-clé
- Envoie les données vers l'endpoint n8n

**Configuration:**
```javascript
N8N_ENDPOINT_URL: "https://barow52161.app.n8n.cloud/webhook/htlm_processor"
```

**API:**
```javascript
AIONUIFlowise.test()    // Test manuel
AIONUIFlowise.reset()   // Réinitialiser les tables traitées
AIONUIFlowise.scan()    // Scanner les tables
```

### Script Data (Data-aionui.js)

**Fonctionnalités:**
- Détecte les tables avec colonne "Data"
- Extrait le mot-clé de la table Data
- Collecte les groupes de tables correspondantes
- Envoie les données vers pandas_agent
- Remplace le contenu avec les résultats

**Configuration:**
```javascript
PANDAS_ENDPOINT_URL: "http://127.0.0.1:5000/pandas-agent/process-all-tables"
```

**API:**
```javascript
AIONUIDataAgent.test()              // Test manuel
AIONUIDataAgent.reset()             // Réinitialiser
AIONUIDataAgent.forceProcess(0)     // Forcer le traitement d'une table
AIONUIDataAgent.findGroups('mot')   // Rechercher des groupes
```

## 🎯 Différences principales avec Claraverse

### 1. Sélecteurs CSS simplifiés
- AIONUI utilise des sélecteurs CSS standard (`table`, `div`)
- Claraverse utilisait des sélecteurs très spécifiques avec classes Tailwind

### 2. Fonctionnalités réduites
- Menu contextuel: Fonctionnalités de base conservées
- Suppression des fonctionnalités avancées spécifiques à Claraverse:
  - Arithmétique (validation, mouvement, rapprochement)
  - Évaluation des risques
  - États financiers SYSCOHADA
  - Échantillonnage audit
  - Analyse de fraude
  - Rapports d'audit

### 3. Nommage cohérent
- Tous les scripts préfixés avec "AIONUI"
- Classes CSS préfixées avec "aionui-"
- API globales préfixées avec "AIONUI"

## 🚀 Utilisation

### 1. Les scripts sont automatiquement chargés
Les scripts sont référencés dans `public/index.html` et se chargent automatiquement au démarrage de l'application.

### 2. Détection automatique des tables
Les scripts utilisent des `MutationObserver` pour détecter automatiquement:
- Les nouvelles tables ajoutées au DOM
- Les tables avec colonnes "Flowise" ou "Data"

### 3. Traitement automatique
- Scan initial après 2 secondes
- Scan périodique toutes les 3 secondes
- Traitement automatique des nouvelles tables détectées

### 4. API de test disponible dans la console

```javascript
// Menu contextuel
AIONUITableMenu.init()

// Flowise
AIONUIFlowise.test()
AIONUIFlowise.reset()

// Data
AIONUIDataAgent.test()
AIONUIDataAgent.reset()
AIONUIDataAgent.findGroups('keyword')
```

## 📝 Notes importantes

### Compatibilité
- Les scripts sont compatibles avec tous les navigateurs modernes
- Utilisation de `MutationObserver` pour la détection dynamique
- Gestion des erreurs avec try/catch

### Performance
- Debouncing des scans (800ms)
- Cache des tables traitées
- Évite les traitements multiples avec classes CSS

### Notifications
- Notifications visuelles pour les actions
- Messages d'erreur clairs
- Logs détaillés dans la console

## 🔍 Débogage

### Console logs
Tous les scripts loggent leurs actions dans la console:
```
🚀 Initialisation du menu contextuel AIONUI v1.0
✅ Menu contextuel AIONUI initialisé avec succès
📊 5 table(s) prêtes pour le menu contextuel
```

### API de test
Utilisez les fonctions de test pour vérifier le fonctionnement:
```javascript
// Tester Flowise
AIONUIFlowise.test()

// Tester Data
AIONUIDataAgent.test()

// Réinitialiser
AIONUIFlowise.reset()
AIONUIDataAgent.reset()
```

### Vérification des tables traitées
```javascript
// Voir les tables avec classe processed
document.querySelectorAll('.aionui-flowise-processed')
document.querySelectorAll('.aionui-data-processed')
```

## ✨ Améliorations futures possibles

1. **Personnalisation des sélecteurs**
   - Ajouter une configuration pour personnaliser les sélecteurs CSS
   - Permettre l'ajout de sélecteurs spécifiques par projet

2. **Fonctionnalités supplémentaires**
   - Réintégrer certaines fonctionnalités avancées de Claraverse si nécessaire
   - Ajouter des fonctionnalités spécifiques à AIONUI

3. **Interface utilisateur**
   - Ajouter un panneau de configuration visuel
   - Permettre l'activation/désactivation des scripts via l'interface

4. **Performance**
   - Optimiser la détection des tables
   - Améliorer le cache et la persistance

## 📚 Références

- **Projet source:** Claraverse (GitHub)
- **Projet cible:** AIONUI
- **Date d'intégration:** 2026-02-22
- **Version:** 1.0.0

## 🎉 Conclusion

L'intégration des scripts Claraverse dans AIONUI a été réalisée avec succès. Les scripts ont été adaptés pour utiliser des sélecteurs CSS standard tout en conservant les fonctionnalités essentielles. Les trois scripts (menu, Flowise, Data) sont maintenant opérationnels dans AIONUI.
