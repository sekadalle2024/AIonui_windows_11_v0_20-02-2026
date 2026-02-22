# Guide de Démarrage Rapide - Scripts AIONUI

## 🚀 Démarrage immédiat

Les scripts sont **déjà intégrés et fonctionnels** dans AIONUI. Aucune configuration supplémentaire n'est nécessaire!

## ✅ Vérification de l'installation

### 1. Ouvrir la console du navigateur
- **Chrome/Edge:** `F12` ou `Ctrl+Shift+I`
- **Firefox:** `F12` ou `Ctrl+Shift+K`

### 2. Vérifier les messages d'initialisation
Vous devriez voir dans la console:
```
🚀 Initialisation du menu contextuel AIONUI v1.0
✅ Menu contextuel AIONUI initialisé avec succès
🚀 Initialisation Flowise AIONUI v1.0
✅ FLOWISE AIONUI INITIALISÉ
🚀 DATA.JS AIONUI V1.0 - INITIALISATION
✅ DATA.JS AIONUI INITIALISÉ
```

### 3. Tester les API
Dans la console, tapez:
```javascript
AIONUITableMenu
AIONUIFlowise
AIONUIDataAgent
```

Si ces objets sont définis, l'installation est réussie! ✅

## 📋 Utilisation du Menu Contextuel

### Ouvrir le menu
1. **Clic droit** sur n'importe quelle table dans l'application
2. Le menu contextuel s'affiche avec plusieurs sections

### Sections disponibles
- ✏️ **Édition des cellules** - Activer/désactiver l'édition
- 📋 **Lignes** - Insérer, dupliquer, supprimer des lignes
- 📊 **Colonnes** - Gérer les colonnes
- 🗃️ **Tables** - Copier, coller, supprimer des tables

### Raccourcis clavier
| Raccourci | Action |
|-----------|--------|
| `Ctrl+E` | Activer l'édition |
| `Ctrl+Shift+↓` | Insérer une ligne |
| `Ctrl+Shift+→` | Insérer une colonne |
| `Ctrl+D` | Dupliquer une ligne |
| `Ctrl+C` | Copier la table |
| `Ctrl+Shift+P` | Coller la table |
| `Escape` | Fermer le menu |

## 🔍 Utilisation de Flowise

### Créer une table Flowise
1. Créez une table avec une colonne nommée **"Flowise"**
2. Dans la première ligne, entrez un **mot-clé** (ex: "Programme", "Mission", etc.)
3. Le script détecte automatiquement la table et collecte les données

### Exemple de table Flowise
```
| Flowise  |
|----------|
| Programme|
```

### Vérification
Dans la console:
```javascript
AIONUIFlowise.scan()  // Voir les tables Flowise détectées
```

## 📊 Utilisation de Data

### Créer une table Data
1. Créez une table avec une colonne nommée **"Data"**
2. Dans la première ligne, entrez un **mot-clé** (ex: "Audit", "Contrôle", etc.)
3. Le script collecte les groupes de tables correspondantes

### Exemple de table Data
```
| Data    |
|---------|
| Audit   |
```

### Vérification
Dans la console:
```javascript
AIONUIDataAgent.scan()  // Voir les tables Data détectées
AIONUIDataAgent.findGroups('Audit')  // Rechercher des groupes
```

## 🧪 Tests manuels

### Tester le menu contextuel
```javascript
// Le menu s'ouvre automatiquement au clic droit sur une table
// Pas de test manuel nécessaire
```

### Tester Flowise
```javascript
// Scanner et traiter toutes les tables Flowise
AIONUIFlowise.test()

// Réinitialiser (permet de retraiter les tables)
AIONUIFlowise.reset()
```

### Tester Data
```javascript
// Scanner et traiter toutes les tables Data
AIONUIDataAgent.test()

// Forcer le traitement de la première table
AIONUIDataAgent.forceProcess(0)

// Réinitialiser
AIONUIDataAgent.reset()
```

## 🔧 Configuration

### Modifier l'endpoint n8n (Flowise)
Éditez `public/Flowise-aionui.js`:
```javascript
const CONFIG = {
  N8N_ENDPOINT_URL: "VOTRE_URL_ICI",
  // ...
};
```

### Modifier l'endpoint Pandas (Data)
Éditez `public/Data-aionui.js`:
```javascript
const CONFIG = {
  PANDAS_ENDPOINT_URL: "VOTRE_URL_ICI",
  // ...
};
```

## 🐛 Dépannage

### Le menu ne s'affiche pas
1. Vérifiez que vous faites un **clic droit** sur une **table**
2. Ouvrez la console et vérifiez les erreurs
3. Testez: `AIONUITableMenu.init()`

### Les tables ne sont pas détectées
1. Vérifiez que la table a bien une colonne "Flowise" ou "Data"
2. Vérifiez dans la console: `AIONUIFlowise.scan()` ou `AIONUIDataAgent.scan()`
3. Réinitialisez: `AIONUIFlowise.reset()` ou `AIONUIDataAgent.reset()`

### Les scripts ne se chargent pas
1. Vérifiez que les fichiers existent dans `public/`:
   - `menu-aionui.js`
   - `Flowise-aionui.js`
   - `Data-aionui.js`
2. Vérifiez `public/index.html` contient les références aux scripts
3. Rechargez la page avec `Ctrl+F5` (cache vidé)

### Erreurs dans la console
1. Ouvrez la console (`F12`)
2. Notez le message d'erreur complet
3. Vérifiez que les endpoints (n8n, Pandas) sont accessibles
4. Testez les API manuellement

## 📊 Logs et débogage

### Activer les logs détaillés
Les logs sont déjà activés par défaut. Dans la console, vous verrez:

**Menu contextuel:**
```
🎯 Initialisation du menu contextuel AIONUI
📊 5 table(s) prêtes pour le menu contextuel
```

**Flowise:**
```
🔍 Recherche de divs contenant le mot-clé "Programme"...
✅ Div 3: Correspondance trouvée. Collecte des tables...
📊 Collecte terminée: 4 table(s) au total
```

**Data:**
```
🔑 EXTRACTION MOT-CLÉ
📝 Mot-clé extrait: "Audit"
🔍 RECHERCHE GROUPES DE TABLES
✅ 2 groupe(s) trouvé(s)
```

### Désactiver les logs
Pour réduire les logs, éditez les fichiers JS et commentez les `console.log()`.

## 🎯 Cas d'usage courants

### 1. Éditer une table existante
1. Clic droit sur la table
2. Sélectionner "Édition des cellules" > "Activer édition"
3. Cliquer sur les cellules pour les modifier
4. Clic droit > "Désactiver édition" quand terminé

### 2. Ajouter des lignes/colonnes
1. Cliquer sur une cellule pour la sélectionner
2. Clic droit sur la table
3. Choisir "Lignes" ou "Colonnes" > Action souhaitée

### 3. Copier une table
1. Clic droit sur la table
2. "Tables" > "📋 Copier table"
3. La table est copiée en mémoire (localStorage)

### 4. Coller une table
1. Cliquer sur une table cible
2. Clic droit > "Tables" > "📄 Coller table"
3. La table copiée est insérée après la table cible

### 5. Traiter des données avec Flowise
1. Créer une table avec colonne "Flowise"
2. Entrer un mot-clé dans la première ligne
3. Le script collecte automatiquement les tables correspondantes
4. Les données sont envoyées à n8n

### 6. Analyser des données avec Data
1. Créer une table avec colonne "Data"
2. Entrer un mot-clé dans la première ligne
3. Le script collecte les groupes de tables
4. Les données sont envoyées à pandas_agent
5. Les résultats remplacent le contenu de la div

## 💡 Astuces

### Raccourcis pratiques
- `Ctrl+E` pour activer rapidement l'édition
- `Ctrl+D` pour dupliquer une ligne rapidement
- `Escape` pour fermer le menu

### API dans la console
```javascript
// Voir toutes les tables
document.querySelectorAll('table')

// Voir les tables traitées par Flowise
document.querySelectorAll('.aionui-flowise-processed')

// Voir les tables traitées par Data
document.querySelectorAll('.aionui-data-processed')

// Réinitialiser tout
AIONUIFlowise.reset()
AIONUIDataAgent.reset()
```

### Forcer le retraitement
Si une table a déjà été traitée et vous voulez la retraiter:
```javascript
// Réinitialiser toutes les tables
AIONUIFlowise.reset()
AIONUIDataAgent.reset()

// Puis relancer le traitement
AIONUIFlowise.test()
AIONUIDataAgent.test()
```

## 📚 Documentation complète

Pour plus de détails, consultez:
- `INTEGRATION_SCRIPTS_CLARAVERSE_AIONUI.md` - Documentation complète
- Code source dans `public/` - Commentaires détaillés dans chaque fichier

## 🎉 Prêt à utiliser!

Les scripts sont maintenant opérationnels. Commencez par:
1. ✅ Vérifier l'installation (console)
2. ✅ Tester le menu contextuel (clic droit sur une table)
3. ✅ Créer une table Flowise ou Data pour tester

Bon travail avec AIONUI! 🚀
