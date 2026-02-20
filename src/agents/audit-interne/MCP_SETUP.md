# Configuration MCP pour l'Agent Audit Interne

## Vue d'ensemble

L'agent Audit Interne utilise un serveur MCP (Model Context Protocol) personnalisé pour appeler directement l'API LangGraph et retourner les tableaux formatés sans passer par l'agent conversationnel.

## Architecture

```
Utilisateur (AIONUI)
    ↓
Agent Gemini (avec instructions)
    ↓
MCP Tool: execute_audit_program
    ↓
Serveur MCP (mcp-server.ts)
    ↓
API LangGraph (http://localhost:3456)
    ↓
Agent LangGraph (auditInterneAgent.ts)
    ↓
Gemini API (8 clés avec rotation)
    ↓
Tableaux Markdown (retour direct)
```

## Installation

### 1. Démarrer le serveur LangGraph

```powershell
.\scripts\start-audit-agent.ps1
```

Le serveur doit être accessible sur http://localhost:3456

### 2. Configurer le serveur MCP dans AIONUI

Le fichier de configuration MCP est déjà créé dans `.kiro/settings/mcp-audit-interne.json`:

```json
{
  "mcpServers": {
    "audit-interne": {
      "command": "node",
      "args": ["--loader", "ts-node/esm", "src/agents/audit-interne/mcp-server.ts"],
      "env": {},
      "disabled": false,
      "autoApprove": ["execute_audit_program"]
    }
  }
}
```

### 3. Fusionner avec la configuration MCP principale

Si vous avez déjà un fichier `.kiro/settings/mcp.json`, fusionnez les configurations:

```json
{
  "mcpServers": {
    "audit-interne": {
      "command": "node",
      "args": ["--loader", "ts-node/esm", "src/agents/audit-interne/mcp-server.ts"],
      "env": {},
      "disabled": false,
      "autoApprove": ["execute_audit_program"]
    },
    // ... autres serveurs MCP
  }
}
```

### 4. Redémarrer AIONUI

Redémarrez AIONUI pour charger le nouveau serveur MCP.

## Utilisation

### Dans AIONUI

1. Sélectionnez l'agent "Audit Interne LangGraph" dans le menu
2. Envoyez une requête avec les paramètres d'audit:

```
[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle, anomalie courantes
[Directive] = Cibler les operations d'inventaire
[Nb de lignes] = 20
```

3. L'agent appellera automatiquement le tool MCP `execute_audit_program`
4. Les tableaux seront affichés directement dans la conversation

### Format de réponse

L'agent retourne UNIQUEMENT deux tableaux markdown:

**Table 1 - Entête de mission:**
| Etape de mission | Norme | Méthode | Reference |
|---|---|---|---|
| Programme de travail | 13.6 Programme de travail | Méthode des contrôles clés par les risques | Programme-001 |

**Table 2 - Programme de travail:**
| no | tâches clés | Point de controle | Risque | ... |
|---|---|---|---|---|
| 1 | ... | ... | ... | ... |
| 2 | ... | ... | ... | ... |
| ... | ... | ... | ... | ... |

## Dépannage

### Le serveur MCP ne démarre pas

Vérifiez que:
- Node.js 18+ est installé
- TypeScript est installé: `npm install -g typescript ts-node`
- Le serveur LangGraph est démarré sur le port 3456

### Le tool n'est pas disponible

1. Vérifiez que le serveur MCP est activé dans `.kiro/settings/mcp.json`
2. Redémarrez AIONUI
3. Vérifiez les logs MCP dans AIONUI

### Erreur "Cannot connect to API"

1. Vérifiez que le serveur LangGraph est démarré:
   ```powershell
   .\scripts\start-audit-agent.ps1
   ```
2. Testez l'API manuellement:
   ```powershell
   curl http://localhost:3456/api/audit/execute -Method POST -ContentType "application/json" -Body '{"userMessage":"[Command] = Programme de travail\n[Processus] = test\n[Nb de lignes] = 5","model":"gemini-2.5-flash"}'
   ```

### L'agent génère du contenu au lieu d'utiliser le tool

L'agent doit être configuré pour utiliser le tool MCP. Vérifiez que:
1. Le fichier `assistant/audit-interne/audit-interne.md` contient les instructions `<critical_instructions>`
2. Le tool est dans la liste `autoApprove` pour éviter les confirmations
3. AIONUI a été redémarré après la configuration MCP

## Avantages de cette approche

1. **Pas de traitement par l'agent**: Les tableaux sont générés par LangGraph et retournés directement
2. **100% de validation**: Structured Output de Gemini garantit un JSON valide
3. **Rotation des clés API**: 8 clés Gemini avec rotation automatique
4. **Performance**: Pas de double traitement, réponse directe
5. **Cohérence**: Même logique que l'interface standalone

## Fichiers impliqués

- `src/agents/audit-interne/mcp-server.ts` - Serveur MCP
- `.kiro/settings/mcp-audit-interne.json` - Configuration MCP
- `assistant/audit-interne/audit-interne.md` - Instructions de l'agent
- `src/agents/audit-interne/auditInterneAgent.ts` - Agent LangGraph
- `src/agents/audit-interne/audit-server.ts` - Serveur Express

## Documentation

- [Guide d'intégration](GUIDE_INTEGRATION_AUDIT_AGENT.md)
- [Documentation complète](README.md)
- [Structured Output](../../AGENT_AUDIT_STRUCTURED_OUTPUT.md)
