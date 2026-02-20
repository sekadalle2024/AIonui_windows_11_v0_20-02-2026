# Solution: Architecture Microservice pour l'Agent Audit Interne

## Problème actuel

L'agent conversationnel Gemini dans AIONUI ajoute des commentaires et ne peut pas être contrôlé pour retourner uniquement les tableaux.

## Solution: Architecture Microservice

### Backend: Workflow LangGraph JS
- Reçoit le message brut de l'utilisateur
- Exécute le workflow LangGraph avec Gemini
- Retourne un JSON structuré

### Frontend: Interface AIONUI
- Envoie le message brut au backend
- Reçoit le JSON
- Parse le JSON et affiche les tableaux markdown
- **Aucun agent conversationnel impliqué**

## Architecture détaillée

```
┌─────────────────────────────────────────────────────────────┐
│                    Utilisateur (AIONUI)                      │
│  - Tape sa requête d'audit                                  │
│  - Clique sur "Envoyer"                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Frontend "Agent fictif" (AIONUI)                │
│  - Pas d'agent conversationnel                              │
│  - Fonction: sendAuditRequest(userMessage)                  │
│  - POST vers http://localhost:3456/api/audit/execute        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         Backend: Serveur Express (audit-server.ts)           │
│  - Endpoint: POST /api/audit/execute                        │
│  - Reçoit: { userMessage, model }                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│      Workflow LangGraph JS (auditInterneAgent.ts)            │
│  - Parse les paramètres du message                          │
│  - Appelle Gemini avec Structured Output                    │
│  - Rotation de 8 clés API                                   │
│  - Retourne JSON validé                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Gemini 2.5 Flash API                      │
│  - Génère le JSON avec responseSchema                       │
│  - 100% valide garanti                                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              JSON retourné au Frontend                       │
│  {                                                           │
│    "Etape mission - Programme": [                           │
│      { "table 1": {...} },                                  │
│      { "table 2": [...] }                                   │
│    ]                                                         │
│  }                                                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         Frontend: Fonction parseJsonToTables()               │
│  - Extrait table 1 et table 2 du JSON                       │
│  - Convertit en tableaux markdown                           │
│  - Affiche dans l'interface                                 │
└─────────────────────────────────────────────────────────────┘
```

## Implémentation nécessaire

### 1. Backend (déjà existant)
✅ `src/agents/audit-interne/audit-server.ts` - Serveur Express
✅ `src/agents/audit-interne/auditInterneAgent.ts` - Workflow LangGraph
✅ Endpoint: `POST http://localhost:3456/api/audit/execute`

### 2. Frontend (à créer dans AIONUI)

#### Option A: Composant React personnalisé
Créer un composant `AuditInterneChat.tsx` similaire à `GeminiChat.tsx` mais qui:
- N'utilise pas d'agent conversationnel
- Envoie directement au backend
- Parse et affiche le JSON

#### Option B: Modifier le preset pour utiliser un type personnalisé
Créer un nouveau type `presetAgentType: 'audit-interne'` qui:
- Court-circuite l'agent conversationnel
- Appelle directement l'API backend
- Affiche les tableaux

### 3. Fonctions Frontend nécessaires

```typescript
// Envoyer la requête au backend
async function sendAuditRequest(userMessage: string, model: string = 'gemini-2.5-flash') {
  const response = await fetch('http://localhost:3456/api/audit/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userMessage, model })
  });
  
  const result = await response.json();
  return result.data;
}

// Parser le JSON en tableaux markdown
function parseJsonToTables(data: any): string {
  const programme = data['Etape mission - Programme'];
  let markdown = '';
  
  // Table 1
  const table1 = programme.find(item => item['table 1'])?.['table 1'];
  if (table1) {
    markdown += '| Etape de mission | Norme | Méthode | Reference |\n';
    markdown += '|---|---|---|---|\n';
    markdown += `| ${table1['Etape de mission']} | ${table1['Norme']} | ${table1['Méthode']} | ${table1['Reference']} |\n\n`;
  }
  
  // Table 2
  const table2 = programme.find(item => item['table 2'])?.['table 2'];
  if (table2 && Array.isArray(table2)) {
    const headers = Object.keys(table2[0]);
    markdown += '| ' + headers.join(' | ') + ' |\n';
    markdown += '|' + headers.map(() => '---').join('|') + '|\n';
    
    table2.forEach(row => {
      const values = headers.map(h => row[h] || '');
      markdown += '| ' + values.join(' | ') + ' |\n';
    });
  }
  
  return markdown;
}
```

## Avantages de cette architecture

1. **Séparation claire**: Frontend ≠ Backend
2. **Pas d'agent conversationnel**: Pas de commentaires ajoutés
3. **Contrôle total**: Le frontend décide comment afficher
4. **Réutilisable**: Le backend peut être appelé par d'autres interfaces
5. **Performance**: Pas de double traitement
6. **Fiabilité**: JSON validé par Structured Output

## Comparaison avec l'interface standalone

L'interface standalone (`audit-chat.html`) fait exactement cela:
- Envoie le message au backend
- Reçoit le JSON
- Parse et affiche les tableaux

Il faut reproduire cette logique dans AIONUI.

## Prochaines étapes

1. Créer un composant React `AuditInterneChat.tsx`
2. Implémenter `sendAuditRequest()` et `parseJsonToTables()`
3. Ajouter le routage dans AIONUI pour ce type d'agent
4. Configurer le preset pour utiliser ce composant

## Fichiers à créer/modifier

- `src/renderer/pages/conversation/audit-interne/AuditInterneChat.tsx` (nouveau)
- `src/renderer/pages/conversation/audit-interne/AuditInterneSendBox.tsx` (nouveau)
- `src/types/acpTypes.ts` (ajouter 'audit-interne' au PresetAgentType)
- `src/common/presets/assistantPresets.ts` (modifier le preset)

## Conclusion

Cette architecture microservice est la seule façon de garantir que l'affichage soit contrôlé à 100% par le frontend, sans intervention d'un agent conversationnel qui pourrait ajouter des commentaires.
