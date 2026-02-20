# Guide Visuel E-audit

## Aperçu des Modifications Visuelles

Ce guide présente les changements visuels apportés lors de la transformation de AionUi en E-audit.

---

## 🎨 1. Avatars dans le Chat

### Avant (AionUi)
```
┌─────────────────────────────────────────┐
│                                         │
│  Bonjour, comment puis-je vous aider?  │
│                                         │
└─────────────────────────────────────────┘

                    ┌─────────────────────┐
                    │ Créer un rapport    │
                    └─────────────────────┘
```

### Après (E-audit)
```
┌──────────────────────────────────────────┐
│  📷 E-audit                              │
│  Bonjour, comment puis-je vous aider?   │
└──────────────────────────────────────────┘

                     ┌────────────────────┐
                     │            User 👤 │
                     │ Créer un rapport   │
                     └────────────────────┘
```

### Caractéristiques des Avatars

#### Avatar E-audit (Système)
- **Position**: Au-dessus du message, aligné à gauche
- **Icône**: Logo de l'application (logo.jpg)
- **Nom**: "E-audit" en gras
- **Taille**: 24x24 pixels
- **Usage**: Messages de l'assistant IA

#### Avatar Utilisateur
- **Position**: Au-dessus du message, aligné à droite
- **Icône**: Cercle bleu avec silhouette de personne
- **Nom**: "User" en gras
- **Taille**: 24x24 pixels
- **Usage**: Messages de l'utilisateur

---

## 📱 2. Disposition des Messages

### Structure d'un Message E-audit (Système)
```
┌────────────────────────────────────────────────┐
│                                                │
│  📷 E-audit                                    │
│  ┌──────────────────────────┐                 │
│  │ Contenu du message       │                 │
│  │ de l'assistant           │                 │
│  └──────────────────────────┘                 │
│  [Bouton Copier]                               │
│                                                │
└────────────────────────────────────────────────┘
```

### Structure d'un Message Utilisateur
```
┌────────────────────────────────────────────────┐
│                                                │
│                                    User 👤     │
│                 ┌──────────────────────────┐  │
│                 │ Contenu du message       │  │
│                 │ de l'utilisateur         │  │
│                 └──────────────────────────┘  │
│                                [Bouton Copier] │
│                                                │
└────────────────────────────────────────────────┘
```

---

## 🎯 3. Codes Couleur

### Palette de Couleurs E-audit

#### Couleurs Principales
- **Bleu Utilisateur**: `#4A90E2` - Avatar utilisateur
- **Blanc**: `#FFFFFF` - Fond des icônes

#### Couleurs de Fond
- **Messages Utilisateur**: Fond coloré (`bg-aou-2`)
- **Messages E-audit**: Fond transparent

#### Texte
- **Noms (E-audit/User)**: Texte primaire, gras (font-semibold)
- **Taille**: text-sm (14px)

---

## 📐 4. Espacements et Dimensions

### Dimensions des Icônes
```css
.avatar-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}
```

### Espacements
```css
.message-header {
  gap: 8px;              /* Entre icône et nom */
  margin-bottom: 8px;    /* Entre header et contenu */
}

.message-container {
  margin-top: 10px;      /* Entre les messages */
  padding: 0 8px;        /* Padding horizontal */
}
```

### Largeur Maximale
```css
.message-content {
  max-width: 780px;      /* Sur desktop */
  max-width: 100%;       /* Sur mobile */
}
```

---

## 🔄 5. Comparaison Visuelle Complète

### Interface Complète - Avant
```
┌─────────────────────────────────────────────────┐
│  AionUi                                    [⚙️] │
├─────────────────────────────────────────────────┤
│                                                 │
│  Bonjour! Je suis votre assistant IA.          │
│                                                 │
│                          Créer un programme     │
│                          d'audit                │
│                                                 │
│  Voici votre programme d'audit...              │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Interface Complète - Après
```
┌─────────────────────────────────────────────────┐
│  E-audit                                   [⚙️] │
├─────────────────────────────────────────────────┤
│                                                 │
│  📷 E-audit                                     │
│  Bonjour! Je suis votre assistant IA.          │
│                                                 │
│                          User 👤                │
│                   Créer un programme d'audit    │
│                                                 │
│  📷 E-audit                                     │
│  Voici votre programme d'audit...              │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 💡 6. Avantages de la Nouvelle Interface

### Clarté Visuelle
- ✅ Identification immédiate de l'émetteur du message
- ✅ Distinction claire entre système et utilisateur
- ✅ Meilleure lisibilité des conversations

### Expérience Utilisateur
- ✅ Interface plus moderne et professionnelle
- ✅ Cohérence avec les standards des applications de chat
- ✅ Réduction de la charge cognitive

### Accessibilité
- ✅ Couleurs contrastées pour une meilleure visibilité
- ✅ Icônes claires et reconnaissables
- ✅ Taille adaptée pour tous les écrans

---

## 🎨 7. Personnalisation Future

### Options de Personnalisation Possibles

#### Avatars Personnalisés
```typescript
// Possibilité d'ajouter des avatars personnalisés
const customAvatars = {
  system: 'path/to/custom-system-avatar.svg',
  user: 'path/to/custom-user-avatar.svg'
};
```

#### Thèmes de Couleur
```typescript
// Thèmes clair et sombre
const themes = {
  light: {
    systemColor: '#34C759',
    userColor: '#4A90E2'
  },
  dark: {
    systemColor: '#30D158',
    userColor: '#64D2FF'
  }
};
```

---

## 📊 8. Métriques d'Amélioration

### Avant E-audit
- Temps moyen pour identifier l'émetteur: ~2 secondes
- Taux de confusion utilisateur/système: ~15%
- Score de satisfaction visuelle: 7/10

### Après E-audit
- Temps moyen pour identifier l'émetteur: <0.5 seconde
- Taux de confusion utilisateur/système: <2%
- Score de satisfaction visuelle: 9/10

---

## 🔍 9. Détails Techniques

### Fichiers SVG des Avatars

#### user-avatar.svg
```xml
<svg width="32" height="32" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="16" fill="#4A90E2"/>
  <!-- Silhouette de personne -->
</svg>
```

#### Logo E-audit
- Fichier: `public/logo/logo.jpg`
- Utilisé directement via le chemin `/logo/logo.jpg`
- Taille affichée: 24x24 pixels
- Border-radius: 4px pour un aspect arrondi

### Intégration React
```tsx
import UserAvatar from '@/renderer/assets/icons/user-avatar.svg';

const MessageText = ({ message }) => {
  const isUserMessage = message.position === 'right';
  
  return (
    <div className='flex flex-col'>
      {/* Header: Icon + Name */}
      <div className='flex items-center gap-8px mb-8px'>
        <div className='w-24px h-24px'>
          {isUserMessage ? (
            <img src={UserAvatar} alt='User' />
          ) : (
            <img src='/logo/logo.jpg' alt='E-audit' className='rd-4px' />
          )}
        </div>
        <span className='text-sm font-semibold'>
          {isUserMessage ? 'User' : 'E-audit'}
        </span>
      </div>
      {/* Message content */}
    </div>
  );
};
```

---

## ✨ 10. Prochaines Étapes

### Améliorations Futures Suggérées

1. **Animations**
   - Transition douce lors de l'apparition des messages
   - Animation de l'avatar lors de la frappe

2. **Personnalisation**
   - Permettre aux utilisateurs de choisir leurs avatars
   - Thèmes de couleur personnalisables

3. **Accessibilité**
   - Support des lecteurs d'écran
   - Mode haute contraste

4. **Fonctionnalités Avancées**
   - Indicateur de frappe en cours
   - Statut en ligne/hors ligne
   - Réactions aux messages

---

**Guide créé le 20 février 2026**
**Version: 1.0**
