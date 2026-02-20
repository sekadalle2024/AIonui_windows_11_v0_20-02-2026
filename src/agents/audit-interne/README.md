# Agent Audit Interne LangGraph

Agent intelligent pour l'élaboration automatisée de programmes de travail d'audit interne, propulsé par LangGraph, Gemini 2.0 Flash et validation Zod.

## 🎯 Objectif

Automatiser la génération de documents d'audit structurés (programmes de travail, cartographies des risques, référentiels de contrôle interne) avec validation JSON garantie.

## ✨ Fonctionnalités

### Workflow LangGraph
- **Parse Input**: Extraction automatique des paramètres du message utilisateur
- **Execute Prompt**: Génération du contenu avec Gemini 2.0 Flash
- **Validate JSON**: Validation stricte avec schéma Zod
- **Retry Logic**: Jusqu'à 3 tentatives automatiques en cas d'échec
- **Finalize**: Retour de la réponse validée

### Rotation des Clés API
- 8 clés API Gemini configurées
- Rotation automatique avec limite de 5 requêtes/minute par clé
- Gestion intelligente des quotas

### Validation JSON
- Schéma Zod strict pour garantir la structure
- Détection et extraction automatique du JSON dans la réponse
- Messages d'erreur détaillés pour le debugging

## 🚀 Démarrage Rapide

### 1. Installation

```bash
# Installer les dépendances (si ce n'est pas déjà fait)
npm install
```

### 2. Démarrer le serveur

```powershell
# Avec PowerShell
.\scripts\start-audit-agent.ps1
```

Ou manuellement:

```bash
# Compiler TypeScript
npx tsc src/agents/audit-interne/auditInterneAgent.ts --outDir dist --module commonjs --target es2020 --esModuleInterop --skipLibCheck
npx tsc src/agents/audit-interne/audit-server.ts --outDir dist --module commonjs --target es2020 --esModuleInterop --skipLibCheck

# Copier les fichiers statiques
mkdir -p dist/agents/audit-interne/public
cp src/agents/audit-interne/public/* dist/agents/audit-interne/public/

# Démarrer le serveur
node dist/agents/audit-interne/audit-server.js
```

### 3. Accéder à l'interface

Ouvrez votre navigateur: **http://localhost:3456**

## 📝 Utilisation

### Interface Web

1. Configurez les paramètres dans le panneau de gauche:
   - **Command**: Type de document (ex: "Programme de travail")
   - **Processus**: Processus à auditer (ex: "inventaire de caisse")
   - **Modèle**: Colonnes du tableau (ex: "Point de controle, Risque, assertion")
   - **Extension**: Colonnes additionnelles
   - **Directive**: Instructions spécifiques
   - **Nombre de lignes**: Nombre de lignes à générer (5-50)

2. Cliquez sur **"🚀 Exécuter l'Agent"**

3. Visualisez le résultat:
   - JSON validé affiché
   - Aperçu du tableau
   - Statistiques d'exécution

### API REST

#### Exécuter l'agent

```bash
POST http://localhost:3456/api/audit/execute
Content-Type: application/json

{
  "userMessage": "[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Modele] : Point de controle, Risque, assertion\n[Extension] = objectif de controle\n[Directive] = Cibler les operations d'inventaire\n[Nb de lignes] = 20"
}
```

Réponse:

```json
{
  "success": true,
  "data": {
    "Etape mission - Programme": [
      {
        "table 1": {
          "Etape de mission": "Programme de travail",
          "Norme": "13.6 Programme de travail",
          "Méthode": "Méthode des contrôles clés par les risques",
          "Reference": "Programme-001"
        }
      },
      {
        "table 2": [
          {
            "no": 1,
            "tâches clés": "...",
            "Point de controle": "...",
            "Risque": "...",
            "contrôle audit": "...",
            "objectif de controle": "...",
            "Document": "..."
          }
        ]
      }
    ]
  },
  "executionTime": 5432,
  "timestamp": "2026-02-20T10:30:00.000Z"
}
```

#### Health Check

```bash
GET http://localhost:3456/api/health
```

#### Informations sur l'agent

```bash
GET http://localhost:3456/api/audit/info
```

### Utilisation Programmatique

```typescript
import { AuditInterneAgent } from './src/agents/audit-interne/auditInterneAgent';

const agent = new AuditInterneAgent();

const userMessage = `[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle
[Directive] = Cibler les operations d'inventaire
[Nb de lignes] = 20`;

const result = await agent.execute(userMessage);

if (result) {
  console.log('✅ Résultat validé:', JSON.stringify(result, null, 2));
} else {
  console.log('❌ Échec de la validation');
}
```

## 🏗️ Architecture

```
src/agents/audit-interne/
├── auditInterneAgent.ts      # Agent LangGraph principal
├── audit-server.ts            # Serveur Express API
├── test-audit-agent.ts        # Script de test
├── public/
│   └── audit-chat.html        # Interface web
└── README.md                  # Documentation
```

### Workflow LangGraph

```mermaid
graph TD
    A[START] --> B[Parse Input]
    B --> C[Execute Prompt]
    C --> D{Erreur API?}
    D -->|Oui| E{Retry < 3?}
    D -->|Non| F[Validate JSON]
    E -->|Oui| G[Retry Prompt]
    E -->|Non| H[Finalize Error]
    G --> C
    F --> I{JSON Valide?}
    I -->|Oui| J[Finalize Success]
    I -->|Non| E
    J --> K[END]
    H --> K
```

## 🔧 Configuration

### Clés API Gemini

Les clés API sont configurées dans `auditInterneAgent.ts`:

```typescript
private apiKeys: string[] = [
  'AIzaSyAXJautjdOLXFfnc3erAaRd8lWg7rJ0zxE', // PROJET A
  'AIzaSyCQ8g3vPR3akxlYdbYpU6I9aEw-pNewTTY', // PROJET B
  // ... 6 autres clés
];
```

### Schéma de Validation

Le schéma Zod garantit la structure du JSON:

```typescript
const AuditResponseSchema = z.object({
  'Etape mission - Programme': z.array(
    z.union([
      z.object({ 'table 1': TableauEnteteSchema }),
      z.object({ 'table 2': z.array(TableauProcessusItemSchema) }),
    ])
  ),
});
```

### Paramètres du Workflow

- **maxRetries**: 3 tentatives maximum
- **Rate Limit**: 5 requêtes/minute par clé API
- **Model**: gemini-2.0-flash-exp

## 📊 Exemple de Sortie

```json
{
  "Etape mission - Programme": [
    {
      "table 1": {
        "Etape de mission": "Programme de travail",
        "Norme": "13.6 Programme de travail",
        "Méthode": "Méthode des contrôles clés par les risques",
        "Reference": "Programme-001"
      }
    },
    {
      "table 2": [
        {
          "no": 1,
          "tâches clés": "Effectuer l'inventaire physique de caisse",
          "Point de controle": "Comptage contradictoire des espèces",
          "Risque": "Détournement d'espèces, erreur de comptage",
          "assertion": "Existence, Exhaustivité",
          "anomalie courantes": "Écarts non justifiés, absence de signatures",
          "contrôle audit": "Vérifier la présence de PV d'inventaire signés",
          "objectif de controle": "S'assurer de l'existence et de l'exactitude des fonds",
          "Document": "PV d'inventaire de caisse, Brouillard de caisse"
        }
      ]
    }
  ]
}
```

## 🧪 Tests

### Test unitaire

```bash
# Compiler et exécuter le test
npx tsc src/agents/audit-interne/test-audit-agent.ts --outDir dist --module commonjs --target es2020 --esModuleInterop --skipLibCheck
node dist/agents/audit-interne/test-audit-agent.js
```

### Test de l'API

```bash
# Avec curl
curl -X POST http://localhost:3456/api/audit/execute \
  -H "Content-Type: application/json" \
  -d '{"userMessage":"[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Nb de lignes] = 10"}'
```

## 🔍 Debugging

### Logs du serveur

Le serveur affiche des logs détaillés:

```
🔄 Tentative 1/3
🔑 Utilisation de la clé API #2
✅ JSON validé avec succès!
✅ Réponse finale validée et prête!
```

### Erreurs courantes

1. **"Toutes les clés API ont atteint leur limite"**
   - Attendez 1 minute pour que les quotas se réinitialisent

2. **"Validation échouée"**
   - Le JSON retourné ne correspond pas au schéma
   - L'agent réessaiera automatiquement (max 3 fois)

3. **"Aucun JSON trouvé dans la réponse"**
   - Le modèle n'a pas retourné de JSON valide
   - Vérifiez le prompt ou réessayez

## 🚀 Intégration dans AIONUI

Pour intégrer cet agent dans le front-end AIONUI:

1. **Ajouter une route dans le menu**:
   ```typescript
   {
     path: '/audit-interne',
     name: 'Audit Interne',
     icon: '🔍',
     component: AuditInterneView
   }
   ```

2. **Créer un composant React**:
   ```typescript
   import React from 'react';
   
   const AuditInterneView = () => {
     return (
       <iframe 
         src="http://localhost:3456" 
         style={{ width: '100%', height: '100vh', border: 'none' }}
       />
     );
   };
   ```

3. **Ou utiliser l'API directement**:
   ```typescript
   const response = await fetch('http://localhost:3456/api/audit/execute', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ userMessage })
   });
   const result = await response.json();
   ```

## 📚 Ressources

- [LangGraph Documentation](https://langchain-ai.github.io/langgraphjs/)
- [Gemini API](https://ai.google.dev/docs)
- [Zod Documentation](https://zod.dev/)
- [CRIPP - Normes d'Audit Interne](https://www.ifaci.com/)

## 🤝 Support

Pour toute question ou problème:
1. Vérifiez les logs du serveur
2. Consultez la section Debugging
3. Testez avec l'exemple fourni

## 📄 Licence

Apache-2.0
