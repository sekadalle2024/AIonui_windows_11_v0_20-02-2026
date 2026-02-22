# Comparaison Claraverse vs AIONUI - Sélecteurs et Adaptations

## 📊 Vue d'ensemble

Ce document compare les sélecteurs CSS et les adaptations effectuées lors de la migration des scripts de Claraverse vers AIONUI.

## 🎯 Sélecteurs CSS

### Tables

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **Sélecteur principal** | `table.min-w-full.border.border-gray-200.dark\:border-gray-700.rounded-lg` | `table` |
| **Spécificité** | Très spécifique (classes Tailwind) | Générique (toutes les tables) |
| **Avantage Claraverse** | Cible précisément les tables du chat | - |
| **Avantage AIONUI** | - | Fonctionne avec n'importe quel style de table |

**Exemple Claraverse:**
```javascript
const tables = document.querySelectorAll(
  'table.min-w-full.border.border-gray-200.dark\\:border-gray-700.rounded-lg'
);
```

**Exemple AIONUI:**
```javascript
const tables = document.querySelectorAll('table');
```

### Divs parentes

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **Sélecteur** | `div.prose.prose-base.dark:prose-invert.max-w-none` | `div` |
| **Spécificité** | Classes Tailwind Typography | Générique |
| **Usage** | Conteneur de messages du chat | Tout conteneur div |

**Exemple Claraverse:**
```javascript
const parentDiv = table.closest(
  'div.prose.prose-base.dark\\:prose-invert.max-w-none'
);
```

**Exemple AIONUI:**
```javascript
const parentDiv = table.closest('div');
```

### Conteneurs overflow

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **Sélecteur** | `div.overflow-x-auto.my-4` | `div` |
| **Spécificité** | Classes Tailwind utilitaires | Générique |
| **Usage** | Wrapper pour scroll horizontal | Tout conteneur div |

## 🏷️ Classes CSS de marquage

### Classes "processed"

| Script | Claraverse | AIONUI |
|--------|-----------|---------|
| **Menu** | `contextual-processed` | `aionui-menu-processed` |
| **Flowise** | `n8n-processed` | `aionui-flowise-processed` |
| **Data** | `data-processed` | `aionui-data-processed` |

**Raison:** Éviter les conflits de nommage entre les deux projets.

## 🔧 Configuration

### Endpoints

| Service | Claraverse | AIONUI |
|---------|-----------|---------|
| **n8n (Flowise)** | `https://barow52161.app.n8n.cloud/webhook/htlm_processor` | Identique |
| **Pandas (Data)** | `http://127.0.0.1:5000/pandas-agent/process-all-tables` | Identique |

### Stockage local

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **Clé Flowise** | `claraverse_n8n_data_v17` | `aionui_flowise_data_v1` |
| **Clé Data** | `claraverse_data_v6` | `aionui_data_v1` |
| **Clé Menu** | `claraverse_table_copy` | `aionui_copied_table` |

## 🎨 Styles et UI

### Menu contextuel

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **Titre** | "Menu Table" | "Menu Table AIONUI" |
| **Couleur principale** | `#380101` (rouge foncé) | Identique |
| **Sections** | 12 sections | 4 sections (simplifiées) |
| **Animations** | Accordéon avec transitions | Identique |

### Notifications

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **Position** | Top-right | Identique |
| **Durée** | 4 secondes | Identique |
| **Styles** | Gradient avec ombres | Identique |
| **Types** | success, error, info | Identique |

## 📋 Fonctionnalités

### Menu contextuel

#### Claraverse (12 sections)
1. ✏️ Édition des cellules
2. 📋 Lignes
3. 📊 Colonnes
4. 🔢 Arithmétique (5 opérations)
5. ⚠️ Évaluation des risques
6. 🗃️ Tables
7. 📁 Excel (10 options)
8. 🐼 Modélisation Pandas
9. 📈 États Financiers SYSCOHADA
10. 🎲 Échantillonnage Audit (7 méthodes)
11. 🔍 Analyse & Détection Fraude (8 analyses)
12. 📝 Rapports d'Audit (5 types)

#### AIONUI (4 sections - simplifiées)
1. ✏️ Édition des cellules
2. 📋 Lignes
3. 📊 Colonnes
4. 🗃️ Tables

**Raison:** Conserver uniquement les fonctionnalités de base pour AIONUI.

### Raccourcis clavier

#### Conservés dans AIONUI
| Raccourci | Action |
|-----------|--------|
| `Ctrl+E` | Activer édition |
| `Ctrl+Shift+↓` | Insérer ligne |
| `Ctrl+Shift+→` | Insérer colonne |
| `Ctrl+D` | Dupliquer ligne |
| `Ctrl+C` | Copier table |
| `Ctrl+Shift+P` | Coller table |
| `Escape` | Fermer menu |

#### Supprimés de AIONUI
- `Ctrl+1` à `Ctrl+5` - Opérations arithmétiques
- `Ctrl+R` - Évaluation risques
- `Ctrl+P` - Pandas agent
- `Ctrl+M` - Modélisation n8n
- `Ctrl+L` - Lead Balance
- `Ctrl+F` - États financiers
- `Ctrl+Shift+1` à `Ctrl+Shift+6` - Échantillonnage
- `Ctrl+Shift+S` - Calculer taille échantillon
- `Ctrl+Shift+R` - Export rapport audit
- `Ctrl+Shift+F` - Export FRAP

## 🔍 Détection des tables

### Claraverse
```javascript
isTableInChat(table) {
  if (!table || !table.parentElement) return false;
  
  // Vérifie si la table est dans un conteneur prose
  const proseContainer = table.closest(
    "div.prose.prose-base.dark\\:prose-invert.max-w-none"
  );
  
  if (!proseContainer) return false;
  
  // Vérifie que la table a les bonnes classes
  const hasCorrectClasses = table.classList.contains("min-w-full") &&
                           table.classList.contains("border");
  
  return hasCorrectClasses;
}
```

### AIONUI
```javascript
isTableInChat(table) {
  if (!table || !table.parentElement) return false;
  
  // Pour AIONUI, on accepte toutes les tables visibles
  // sauf celles dans des menus ou éléments cachés
  const isVisible = table.offsetParent !== null;
  const isInMenu = table.closest("#contextual-table-menu-advanced");
  
  return isVisible && !isInMenu;
}
```

**Différence clé:** AIONUI accepte toutes les tables visibles, Claraverse est plus restrictif.

## 🌐 API globales

### Claraverse
```javascript
window.ContextualMenuManager
window.FlowiseAgent
window.DataAgent
```

### AIONUI
```javascript
window.AIONUITableMenu
window.AIONUIFlowise
window.AIONUIDataAgent
```

**Raison:** Préfixe "AIONUI" pour éviter les conflits et identifier clairement l'origine.

## 📊 Comparaison des performances

### Scan des tables

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **Délai initial** | 2 secondes | Identique |
| **Intervalle scan** | 3 secondes | Identique |
| **Debounce** | 800ms | Identique |
| **MutationObserver** | Oui | Identique |

### Cache et persistance

| Aspect | Claraverse | AIONUI |
|--------|-----------|---------|
| **localStorage** | Oui | Oui |
| **Durée cache** | 24 heures | Identique |
| **Taille max cache** | 50 entrées | Identique |
| **WeakMap cache** | Oui | Oui |

## 🎯 Cas d'usage

### Claraverse - Audit comptable complet
- Opérations arithmétiques complexes
- Évaluation des risques
- États financiers SYSCOHADA
- Échantillonnage statistique
- Détection de fraude
- Rapports d'audit structurés

### AIONUI - Manipulation de tables basique
- Édition de cellules
- Gestion de lignes/colonnes
- Copie/collage de tables
- Traitement avec Flowise/Data

## 📈 Évolution possible

### Fonctionnalités à réintégrer si nécessaire

1. **Arithmétique** - Si besoin de calculs dans AIONUI
2. **Excel** - Import/export si nécessaire
3. **Rapports** - Si génération de documents requise

### Nouvelles fonctionnalités AIONUI

1. **Sélecteurs configurables** - Permettre la personnalisation
2. **Thèmes** - Adapter les couleurs au thème AIONUI
3. **Intégration native** - Meilleure intégration avec l'UI AIONUI

## 🔄 Migration

### Étapes de migration effectuées

1. ✅ Adaptation des sélecteurs CSS (spécifiques → génériques)
2. ✅ Renommage des classes et API
3. ✅ Simplification des fonctionnalités
4. ✅ Conservation de la structure de base
5. ✅ Tests et validation

### Compatibilité

| Aspect | Compatible |
|--------|-----------|
| **Navigateurs modernes** | ✅ Oui |
| **Chrome/Edge** | ✅ Oui |
| **Firefox** | ✅ Oui |
| **Safari** | ✅ Oui |
| **Mobile** | ⚠️ Partiel (menu tactile) |

## 📝 Recommandations

### Pour Claraverse
- Conserver les sélecteurs spécifiques pour la précision
- Maintenir toutes les fonctionnalités avancées
- Continuer l'évolution des fonctionnalités d'audit

### Pour AIONUI
- Utiliser les sélecteurs génériques pour la flexibilité
- Ajouter des fonctionnalités au besoin
- Personnaliser l'UI selon le design AIONUI
- Considérer l'ajout de fonctionnalités avancées si nécessaire

## 🎉 Conclusion

L'adaptation de Claraverse vers AIONUI a été réussie avec:
- ✅ Sélecteurs CSS simplifiés et génériques
- ✅ Fonctionnalités de base conservées
- ✅ API claire et préfixée
- ✅ Code maintenable et extensible
- ✅ Performance identique

Les deux projets peuvent maintenant évoluer indépendamment tout en partageant les concepts de base.
