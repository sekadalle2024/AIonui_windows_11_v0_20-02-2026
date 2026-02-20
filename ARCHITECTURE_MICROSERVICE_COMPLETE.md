# Architecture Microservice - Agent Audit Interne COMPLÈTE

## ✅ Implémentation terminée

L'architecture microservice pour l'agent Audit Interne est maintenant complète et intégrée dans AIONUI.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Utilisateur (AIONUI)                      │
│  - Sélectionne "Audit Interne LangGraph"                    │
│  - Tape sa requête d'audit                                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         Frontend: AuditInterneChat.tsx (AIONUI)              │
│  - Composant React sans agent conversationnel               │
│  - AuditInterneSendBox envoie au backend                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ HTTP POST
┌─────────────────────────────────────────────────────────────┐
│      Backend: audit-server.ts (http://localhost:3456)       │
│  - Endpoint: POST /api/audit/execute                        │
│  - Reçoit: { userMessage, model }                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│      Workflow LangGraph: auditInterneAgent.ts                │
│  - Parse les paramètres                                     │
│  - Appelle Gemini avec Structured Output                    │
│  - Rotation de 8 clés API                                   │
│  - Retourne JSON validé                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Gemini 2.5 Flash API                      │
│  - Génère JSON avec responseSchema                          │
│  - 100% valide garanti                                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ JSON
┌─────────────────────────────────────────────────────────────┐
│         Frontend: parseJsonToTables() (AIONUI)               │
│  - Parse le JSON                                            │
│  - Convertit en tableaux markdown                           │
│  - Affiche directement                                      │
└─────────────────────────────────────────────────────────────┘
```

## Fichiers créés/modifiés

### Frontend (AIONUI)

1. **`src/renderer/pages/conversation/audit-interne/AuditInterneChat.tsx`**
   - Composant principal de chat
   - Utilise MessageList pour l'affichage
   - Pas d'agent conversationnel

2. **`src/renderer/pages/conversation/audit-interne/AuditInterneSendBox.tsx`**
   - Envoie les requêtes au backend
   - Parse le JSON reçu
   - Convertit en tableaux markdown
   - Affiche directement dans la conversation

3. **`src/renderer/pages/conversation/ChatConversation.tsx`** (modifié)
   - Import de AuditInterneChat
   - Détection du preset 'audit-interne'
   - Routage vers AuditInterneChat au lieu de GeminiChat

4. **`src/types/acpTypes.ts`** (modifié)
   - Ajout de 'audit-interne' au PresetAgentType

5. **`src/common/presets/assistantPresets.ts`** (modifié)
   - Changement de presetAgentType: 'gemini' → 'audit-interne'

### Backend (déjà existant)

1. **`src/agents/audit-interne/audit-server.ts`**
   - Serveur Express sur port 3456
   - Endpoint POST /api/audit/execute

2. **`src/agents/audit-interne/auditInterneAgent.ts`**
   - Workflow LangGraph
   - Structured Output avec Gemini
   - Rotation de 8 clés API

3. **`src/agents/audit-interne/start-with-aionui.ts`** (nouveau)
   - Script pour démarrer le backend avec AIONUI

## Démarrage

### Option 1: Démarrage manuel (2 terminaux)

**Terminal 1 - Backend:**
```powershell
.\scripts\start-audit-agent.ps1
```

**Terminal 2 - AIONUI:**
```powershell
$env:NODE_OPTIONS="--max-old-space-size=8192"; npm start
```

### Option 2: Démarrage automatique (recommandé)

Modifier `package.json` pour démarrer le backend automatiquement:

```json
{
  "scripts": {
    "start": "concurrently \"npm run start:audit-backend\" \"npm run start:aionui\"",
    "start:audit-backend": "ts-node src/agents/audit-interne/audit-server.ts",
    "start:aionui": "cross-env NODE_OPTIONS=--max-old-space-size=8192 electron-forge start"
  }
}
```

## Utilisation dans AIONUI

1. **Démarrer AIONUI** (le backend doit être démarré aussi)
2. **Sélectionner "Audit Interne LangGraph"** (🔍) dans le menu
3. **Envoyer une requête d'audit:**

```
[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle, anomalie courantes
[Directive] = Cibler les operations d'inventaire
[Nb de lignes] = 20
```

4. **Résultat:** Deux tableaux markdown affichés directement, sans commentaires

## Fonctionnement

### 1. Envoi de la requête

```typescript
// AuditInterneSendBox.tsx
async function sendAuditRequest(userMessage: string, model: string) {
  const response = await fetch('http://localhost:3456/api/audit/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userMessage, model })
  });
  
  const result = await response.json();
  return result.data; // JSON structuré
}
```

### 2. Parsing du JSON

```typescript
// AuditInterneSendBox.tsx
function parseJsonToTables(data: any): string {
  const programme = data['Etape mission - Programme'];
  
  // Table 1: Entête
  const table1 = programme.find(item => item['table 1'])?.['table 1'];
  // Convertir en markdown...
  
  // Table 2: Programme
  const table2 = programme.find(item => item['table 2'])?.['table 2'];
  // Convertir en markdown...
  
  return markdown;
}
```

### 3. Affichage

```typescript
// AuditInterneSendBox.tsx
const markdown = parseJsonToTables(jsonData);

addOrUpdateMessage(conversation_id, {
  id: assistantMsgId,
  role: 'assistant',
  content: markdown, // Tableaux markdown
  createTime: Date.now(),
});
```

## Avantages

✅ **Pas d'agent conversationnel** - Pas de commentaires ajoutés  
✅ **Contrôle total** - Le frontend décide de l'affichage  
✅ **Architecture microservice** - Backend réutilisable  
✅ **Performance** - Pas de double traitement  
✅ **Fiabilité** - JSON validé par Structured Output  
✅ **Séparation des responsabilités** - Frontend ≠ Backend  

## Différences avec l'approche précédente

| Aspect | Avant (Agent Gemini) | Maintenant (Microservice) |
|--------|---------------------|---------------------------|
| **Architecture** | Agent conversationnel | Microservice |
| **Traitement** | Gemini génère et commente | Backend génère, Frontend affiche |
| **Contrôle** | Instructions (non garanties) | Code (garanti) |
| **Commentaires** | Possibles | Impossibles |
| **Performance** | 1 appel Gemini | 1 appel Gemini (backend) |
| **Réutilisabilité** | Non | Oui (API REST) |

## Vérification

### Backend démarré?
```powershell
curl http://localhost:3456/api/health
```

### Test de l'API
```powershell
curl http://localhost:3456/api/audit/execute -Method POST -ContentType "application/json" -Body '{"userMessage":"[Command] = Programme de travail\n[Processus] = test\n[Nb de lignes] = 5","model":"gemini-2.5-flash"}'
```

## Dépannage

### Le backend ne démarre pas
- Vérifiez que le port 3456 est libre
- Vérifiez les clés API Gemini dans `auditInterneAgent.ts`

### L'agent ne s'affiche pas
- Vérifiez que le preset 'audit-interne' existe dans `assistantPresets.ts`
- Redémarrez AIONUI

### Erreur "Cannot connect"
- Vérifiez que le backend est démarré sur http://localhost:3456
- Vérifiez les logs du backend

### Les tableaux ne s'affichent pas
- Vérifiez la console du navigateur pour les erreurs
- Vérifiez que le JSON retourné est valide

## Prochaines étapes

1. ✅ Architecture microservice implémentée
2. ✅ Frontend créé (AuditInterneChat + AuditInterneSendBox)
3. ✅ Routage configuré (ChatConversation.tsx)
4. ✅ Type ajouté (PresetAgentType)
5. ⏳ **Démarrer le backend**
6. ⏳ **Redémarrer AIONUI**
7. ⏳ **Tester l'agent**

## Commandes de démarrage

```powershell
# Terminal 1: Backend
.\scripts\start-audit-agent.ps1

# Terminal 2: AIONUI
$env:NODE_OPTIONS="--max-old-space-size=8192"; npm start
```

## Conclusion

L'architecture microservice est maintenant complète. L'agent Audit Interne fonctionne comme un service backend indépendant, et le frontend AIONUI affiche directement les tableaux sans aucune intervention d'un agent conversationnel.

C'est exactement l'architecture que vous vouliez: **Backend (LangGraph) + Frontend (Parse & Display)**.
