# Guide d'Intégration - Agent Audit Interne LangGraph

## 🎯 Vue d'ensemble

Ce guide explique comment intégrer l'agent d'audit interne LangGraph dans le projet AIONUI.

## ✅ Ce qui a été créé

### 1. Agent LangGraph (`src/agents/audit-interne/auditInterneAgent.ts`)
- Workflow avec 5 nœuds: parse_input → execute_prompt → validate_json → retry_prompt → finalize
- Rotation automatique de 8 clés API Gemini
- Validation JSON stricte avec Zod
- Retry automatique (max 3 tentatives)

### 2. Serveur Express (`src/agents/audit-interne/audit-server.ts`)
- API REST sur le port 3456
- Endpoints:
  - `POST /api/audit/execute` - Exécuter l'agent
  - `GET /api/health` - Health check
  - `GET /api/audit/info` - Informations sur l'agent
  - `GET /` - Interface web

### 3. Interface Web (`src/agents/audit-interne/public/audit-chat.html`)
- Interface moderne et responsive
- Configuration des paramètres d'audit
- Visualisation des résultats JSON
- Aperçu des tableaux générés
- Statistiques en temps réel

### 4. Scripts et Documentation
- `scripts/start-audit-agent.ps1` - Script de démarrage PowerShell
- `src/agents/audit-interne/test-audit-agent.ts` - Script de test
- `src/agents/audit-interne/README.md` - Documentation complète

## 🚀 Démarrage Rapide

### Étape 1: Démarrer le serveur

```powershell
# Avec PowerShell
.\scripts\start-audit-agent.ps1
```

Le serveur démarre sur **http://localhost:3456**

### Étape 2: Tester l'interface web

Ouvrez votre navigateur: **http://localhost:3456**

### Étape 3: Tester l'API

```bash
curl -X POST http://localhost:3456/api/audit/execute \
  -H "Content-Type: application/json" \
  -d '{
    "userMessage": "[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Modele] : Point de controle, Risque, assertion\n[Extension] = objectif de controle\n[Nb de lignes] = 10"
  }'
```

## 🔧 Intégration dans AIONUI

### Option 1: Iframe (Plus simple)

Ajoutez une route dans votre application React:

```typescript
// src/routes/AuditInterneRoute.tsx
import React from 'react';

export const AuditInterneRoute: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <iframe 
        src="http://localhost:3456" 
        style={{ 
          width: '100%', 
          height: '100%', 
          border: 'none' 
        }}
        title="Agent Audit Interne"
      />
    </div>
  );
};
```

### Option 2: Composant React natif (Plus intégré)

Créez un composant qui utilise l'API:

```typescript
// src/components/AuditInterneAgent.tsx
import React, { useState } from 'react';

interface AuditParams {
  command: string;
  processus: string;
  modele: string;
  extension: string;
  directive: string;
  nbLignes: number;
}

export const AuditInterneAgent: React.FC = () => {
  const [params, setParams] = useState<AuditParams>({
    command: 'Programme de travail',
    processus: 'inventaire de caisse',
    modele: 'Point de controle, Risque, assertion',
    extension: 'objectif de controle',
    directive: 'Cibler les operations d\'inventaire',
    nbLignes: 20,
  });
  
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const executeAgent = async () => {
    setLoading(true);
    
    const userMessage = `[Command] = ${params.command}
[Processus] = ${params.processus}
[Modele] : ${params.modele}
[Extension] = ${params.extension}
[Directive] = ${params.directive}
[Nb de lignes] = ${params.nbLignes}`;

    try {
      const response = await fetch('http://localhost:3456/api/audit/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userMessage }),
      });
      
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Agent Audit Interne</h1>
      
      {/* Formulaire de configuration */}
      <div>
        <input 
          value={params.processus}
          onChange={(e) => setParams({...params, processus: e.target.value})}
          placeholder="Processus"
        />
        {/* Autres champs... */}
      </div>
      
      <button onClick={executeAgent} disabled={loading}>
        {loading ? 'Exécution...' : 'Exécuter l\'Agent'}
      </button>
      
      {/* Affichage du résultat */}
      {result && (
        <pre>{JSON.stringify(result, null, 2)}</pre>
      )}
    </div>
  );
};
```

### Option 3: Service TypeScript (Pour usage programmatique)

```typescript
// src/services/auditInterneService.ts
export class AuditInterneService {
  private baseUrl = 'http://localhost:3456/api';

  async executeAudit(params: {
    command: string;
    processus: string;
    modele?: string;
    extension?: string;
    directive?: string;
    nbLignes?: number;
  }) {
    const userMessage = `[Command] = ${params.command}
[Processus] = ${params.processus}
[Modele] : ${params.modele || ''}
[Extension] = ${params.extension || ''}
[Directive] = ${params.directive || ''}
[Nb de lignes] = ${params.nbLignes || 20}`;

    const response = await fetch(`${this.baseUrl}/audit/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userMessage }),
    });

    if (!response.ok) {
      throw new Error(`Erreur API: ${response.statusText}`);
    }

    return response.json();
  }

  async healthCheck() {
    const response = await fetch(`${this.baseUrl}/health`);
    return response.json();
  }

  async getInfo() {
    const response = await fetch(`${this.baseUrl}/audit/info`);
    return response.json();
  }
}

// Utilisation
const auditService = new AuditInterneService();
const result = await auditService.executeAudit({
  command: 'Programme de travail',
  processus: 'inventaire de caisse',
  nbLignes: 15,
});
```

## 📋 Ajout au Menu AIONUI

Modifiez votre configuration de routes:

```typescript
// src/config/routes.ts
export const routes = [
  // ... autres routes
  {
    path: '/audit-interne',
    name: 'Audit Interne',
    icon: '🔍',
    component: AuditInterneRoute,
    description: 'Agent LangGraph pour l\'audit interne',
  },
];
```

## 🔄 Workflow de l'Agent

```
1. Parse Input
   ↓
   Extraction des paramètres du message utilisateur
   
2. Execute Prompt
   ↓
   Génération avec Gemini 2.0 Flash
   (Rotation automatique des clés API)
   
3. Validate JSON
   ↓
   Validation stricte avec schéma Zod
   
4. Retry si échec (max 3 fois)
   ↓
   Nouvelle tentative avec une autre clé API
   
5. Finalize
   ↓
   Retour du JSON validé
```

## 🎨 Personnalisation

### Modifier le schéma de validation

Éditez `src/agents/audit-interne/auditInterneAgent.ts`:

```typescript
const TableauProcessusItemSchema = z.object({
  no: z.number(),
  'tâches clés': z.string(),
  // Ajoutez vos colonnes personnalisées ici
  'ma_colonne': z.string().optional(),
});
```

### Ajouter des clés API

```typescript
private apiKeys: string[] = [
  'AIzaSyAXJautjdOLXFfnc3erAaRd8lWg7rJ0zxE',
  // Ajoutez vos clés ici
  'VOTRE_NOUVELLE_CLE',
];
```

### Modifier le prompt

Éditez la méthode `buildAuditPrompt()`:

```typescript
private buildAuditPrompt(state: AuditState): string {
  return `[Rôle]
Votre rôle personnalisé...

[Tâche]
Votre tâche personnalisée...

[Format de réponse]
Votre format...`;
}
```

## 🧪 Tests

### Test manuel avec l'interface

1. Démarrez le serveur: `.\scripts\start-audit-agent.ps1`
2. Ouvrez http://localhost:3456
3. Configurez les paramètres
4. Cliquez sur "Exécuter l'Agent"

### Test programmatique

```bash
# Compiler et exécuter le test
npx tsc src/agents/audit-interne/test-audit-agent.ts --outDir dist --module commonjs --target es2020 --esModuleInterop --skipLibCheck
node dist/agents/audit-interne/test-audit-agent.js
```

### Test de l'API avec curl

```bash
curl -X POST http://localhost:3456/api/audit/execute \
  -H "Content-Type: application/json" \
  -d @test-request.json
```

Avec `test-request.json`:
```json
{
  "userMessage": "[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Nb de lignes] = 10"
}
```

## 📊 Monitoring

### Logs du serveur

Le serveur affiche:
- Nombre de tentatives
- Clé API utilisée
- Temps d'exécution
- Statut de validation

### Statistiques dans l'interface

L'interface web affiche:
- Nombre total de requêtes
- Nombre de tentatives (retries)
- Nombre de succès

## 🐛 Dépannage

### Le serveur ne démarre pas

```powershell
# Vérifier que le port 3456 est libre
netstat -ano | findstr :3456

# Tuer le processus si nécessaire
taskkill /PID <PID> /F
```

### Erreur "Toutes les clés API ont atteint leur limite"

Attendez 1 minute pour que les quotas se réinitialisent.

### JSON non validé après 3 tentatives

- Vérifiez le prompt dans `buildAuditPrompt()`
- Vérifiez que le schéma Zod correspond à la structure attendue
- Consultez les logs pour voir la réponse brute

## 🚀 Déploiement en Production

### 1. Variables d'environnement

Créez un fichier `.env`:

```env
PORT=3456
NODE_ENV=production
GEMINI_API_KEYS=key1,key2,key3,...
MAX_RETRIES=3
RATE_LIMIT_PER_KEY=5
```

### 2. Modifier l'agent pour utiliser les variables

```typescript
constructor() {
  this.apiKeys = process.env.GEMINI_API_KEYS?.split(',') || [];
  this.maxRetries = parseInt(process.env.MAX_RETRIES || '3');
}
```

### 3. Utiliser PM2 pour la gestion du processus

```bash
npm install -g pm2

# Démarrer
pm2 start dist/agents/audit-interne/audit-server.js --name audit-agent

# Logs
pm2 logs audit-agent

# Redémarrer
pm2 restart audit-agent
```

## 📚 Ressources

- [Documentation complète](src/agents/audit-interne/README.md)
- [LangGraph Docs](https://langchain-ai.github.io/langgraphjs/)
- [Gemini API](https://ai.google.dev/docs)
- [Zod Documentation](https://zod.dev/)

## ✅ Checklist d'intégration

- [ ] Serveur démarré et accessible sur http://localhost:3456
- [ ] Interface web fonctionnelle
- [ ] API testée avec curl ou Postman
- [ ] Route ajoutée dans AIONUI
- [ ] Composant React créé (si Option 2)
- [ ] Tests manuels réussis
- [ ] Documentation lue et comprise

## 🎉 Prochaines étapes

1. Tester l'agent avec différents processus d'audit
2. Personnaliser le schéma de validation selon vos besoins
3. Intégrer dans le menu principal d'AIONUI
4. Ajouter des fonctionnalités supplémentaires (export PDF, sauvegarde, etc.)

Votre agent d'audit interne LangGraph est maintenant prêt à être utilisé! 🚀
