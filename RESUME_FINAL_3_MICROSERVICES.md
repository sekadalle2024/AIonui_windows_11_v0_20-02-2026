# Résumé Final - 3 Microservices AIONUI

## ✅ Statut: COMPLET

Trois agents fonctionnent maintenant en architecture microservice dans AIONUI:
1. **Audit Interne** (port 3456) - LangGraph + Gemini
2. **NotebookLM** (port 3457) - LangGraph + MCP CLI
3. **n8n Workflow** (port 3458) - Endpoint externe

## Architecture globale

```
┌─────────────────────────────────────────────────────────────┐
│                         AIONUI                               │
│                    (Frontend React)                          │
└──────────┬──────────────┬──────────────┬────────────────────┘
           │              │              │
           ▼              ▼              ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Audit        │  │ NotebookLM   │  │ n8n          │
│ Port: 3456   │  │ Port: 3457   │  │ Port: 3458   │
│ LangGraph 1  │  │ LangGraph 3  │  │ Direct API   │
└──────────────┘  └──────────────┘  └──────┬───────┘
                                            │
                                            ▼
                                    ┌──────────────┐
                                    │ n8n Cloud    │
                                    │ (externe)    │
                                    └──────────────┘
```

## Comparaison des trois agents

| Aspect | Audit Interne | NotebookLM | n8n |
|--------|---------------|------------|-----|
| **Port** | 3456 | 3457 | 3458 |
| **Architecture** | LangGraph 1 node | LangGraph 3 nodes | Direct API call |
| **Endpoint** | Interne (Gemini) | Interne (MCP CLI) | Externe (n8n Cloud) |
| **Workflow** | Parse → Execute → Validate → Retry → Finalize | Query Analyst → CLI Executor → Validator | Call → Normalize → Parse |
| **Tools** | Aucun | MCP NotebookLM | n8n webhook |
| **Fuzzy Search** | Non | Oui | Non |
| **Structured Output** | Oui (direct) | Oui (validation) | Non (format detection) |
| **Rotation clés API** | 8 clés Gemini | 8 clés Gemini | N/A |
| **Format sortie** | Tableaux markdown | Markdown structuré | Tableaux markdown |
| **Timeout** | Standard | Standard | 10 minutes |
| **Preset ID** | audit-interne | langgraph-notebooklm | n8n-workflow |
| **PresetAgentType** | audit-interne | notebooklm | n8n |
| **Avatar** | 🔍 | 🤖 | 🔄 |

## Fichiers créés/modifiés

### Audit Interne (existant)

**Backend:**
- `src/agents/audit-interne/auditInterneAgent.ts`
- `src/agents/audit-interne/audit-server.ts`

**Frontend:**
- `src/renderer/pages/conversation/audit-interne/AuditInterneChat.tsx`
- `src/renderer/pages/conversation/audit-interne/AuditInterneSendBox.tsx`

**Scripts:**
- `scripts/start-audit-agent.ps1`

### NotebookLM (existant)

**Backend:**
- `src/agents/notebooklm/notebooklm-server.ts`
- `src/agents/notebooklm/notebooklmWorkflow.ts`

**Frontend:**
- `src/renderer/pages/conversation/notebooklm/NotebookLMChat.tsx`
- `src/renderer/pages/conversation/notebooklm/NotebookLMSendBox.tsx`

**Scripts:**
- `scripts/start-notebooklm-agent.ps1`

### n8n (nouveau) ✨

**Backend:**
- `src/agents/n8n/n8n-server.ts` ✨ NOUVEAU
- `src/agents/n8n/n8nResponseParser.ts` ✨ NOUVEAU

**Frontend:**
- `src/renderer/pages/conversation/n8n/N8nChat.tsx` ✨ NOUVEAU
- `src/renderer/pages/conversation/n8n/N8nSendBox.tsx` ✨ NOUVEAU

**Scripts:**
- `scripts/start-n8n-agent.ps1` ✨ NOUVEAU

### Configuration (modifiés)

- `src/types/acpTypes.ts` - Ajouté 'n8n' au PresetAgentType
- `src/common/presets/assistantPresets.ts` - Ajouté preset 'n8n-workflow'
- `src/renderer/pages/conversation/ChatConversation.tsx` - Ajouté routage n8n
- `START_COMPLETE.ps1` - Démarre les 3 backends + AIONUI

## Démarrage

### Script complet (recommandé)

```powershell
.\START_COMPLETE.ps1
```

**Ce script:**
1. Démarre le backend Audit Interne (port 3456) en arrière-plan
2. Démarre le backend NotebookLM (port 3457) en arrière-plan
3. Démarre le backend n8n (port 3458) en arrière-plan
4. Attend 10 secondes
5. Vérifie que les backends sont accessibles
6. Démarre AIONUI avec 8GB de mémoire Node.js
7. Arrête automatiquement les backends quand AIONUI se ferme

### Backends individuels

**Audit Interne:**
```powershell
.\scripts\start-audit-agent.ps1
```

**NotebookLM:**
```powershell
.\scripts\start-notebooklm-agent.ps1
```

**n8n:**
```powershell
.\scripts\start-n8n-agent.ps1
```

## Utilisation

### Audit Interne (🔍)

1. Sélectionnez "Audit Interne LangGraph"
2. Envoyez votre requête:
   ```
   [Command] = Programme de travail
   [Processus] = inventaire de caisse
   [Nb de lignes] = 20
   ```
3. Les tableaux s'affichent directement

### NotebookLM (🤖)

1. Sélectionnez "LangGraph NotebookLM"
2. Exemples de requêtes:
   - `liste mes notebooks`
   - `envoie la requete au notebook "Framework Audit" : "programme de travail"`
3. Les réponses s'affichent de manière structurée

### n8n Workflow (🔄)

1. Sélectionnez "n8n Workflow"
2. Exemple:
   - `Génère un programme de travail pour l'inventaire de caisse`
3. Les tableaux s'affichent directement

## Endpoints API

### Audit Interne (port 3456)

**Execute workflow:**
```bash
POST http://localhost:3456/api/audit/execute
Content-Type: application/json

{
  "userMessage": "[Command] = Programme de travail\n[Processus] = inventaire",
  "model": "gemini-2.5-flash"
}
```

### NotebookLM (port 3457)

**Health check:**
```bash
GET http://localhost:3457/health
```

**Execute workflow:**
```bash
POST http://localhost:3457/api/notebooklm/execute
Content-Type: application/json

{
  "userMessage": "liste mes notebooks",
  "model": "gemini-2.5-flash"
}
```

### n8n (port 3458)

**Health check:**
```bash
GET http://localhost:3458/health
```

**Execute workflow:**
```bash
POST http://localhost:3458/api/n8n/execute
Content-Type: application/json

{
  "userMessage": "Génère un programme de travail pour l inventaire"
}
```

## Avantages de l'architecture microservice

✅ **Séparation des préoccupations** - Backend et frontend indépendants  
✅ **Réutilisabilité** - Les backends peuvent être utilisés par d'autres clients  
✅ **Scalabilité** - Chaque backend peut être déployé séparément  
✅ **Testabilité** - Les backends peuvent être testés indépendamment  
✅ **Pas d'agent conversationnel** - Affichage contrôlé et prévisible  
✅ **Performance** - Rotation de clés API (Audit, NotebookLM)  
✅ **Maintenance** - Code organisé et modulaire  
✅ **Flexibilité** - Support d'endpoints externes (n8n)  

## Workflow type

### Audit Interne (1 node)

```
User Input → Parse → Execute Prompt (Structured Output) → Validate → Retry (si erreur) → Finalize → Frontend Display
```

### NotebookLM (3 nodes)

```
User Input → Query Analyst (list + fuzzy search) → CLI Executor (MCP tool) → Validator (Structured Output) → Frontend Display
```

### n8n (Direct API)

```
User Input → Call n8n Endpoint → Normalize Response → Parse to Markdown → Frontend Display
```

## Gestion des erreurs

### Backend inaccessible

**Message affiché:**
```
❌ Erreur: HTTP error! status: 500

Assurez-vous que:
1. Le serveur [backend] est démarré sur http://localhost:[port]
2. [Conditions spécifiques au backend]
```

### Timeout

**Audit Interne / NotebookLM:** Retry automatique (max 3 fois)  
**n8n:** Message avec troubleshooting (timeout 10 minutes)

### JSON invalide

**Audit Interne:** Retry automatique avec Structured Output  
**NotebookLM:** Correction automatique avec Gemini Structured Output  
**n8n:** Détection de format et conversion automatique

## Extraction depuis Claraverse (n8n)

Les éléments suivants ont été extraits de `n8n_endpoint/claraApiService.ts`:

1. **URL endpoint:** `https://fetanif511.app.n8n.cloud/webhook/integration`
2. **Timeout:** 10 minutes (600 000 ms)
3. **Normalisation:** `normalizeN8nResponse()` - 4 formats supportés
4. **Conversion Markdown:** 
   - `convertStructuredDataToMarkdown()`
   - `detectTableType()` - 3 types de tables
   - Conversion automatique en tableaux

## Prochaines étapes possibles

### Court terme
1. Ajouter des tests unitaires pour les workflows
2. Améliorer les messages d'erreur
3. Ajouter des logs détaillés
4. Créer des fichiers de documentation pour n8n

### Moyen terme
1. Ajouter plus de fonctionnalités NotebookLM (create, research, generate)
2. Support d'attachments pour n8n
3. Créer d'autres agents en microservice (ex: PDF Generator, Data Analyzer)
4. Ajouter un dashboard de monitoring des backends

### Long terme
1. Déployer les backends sur des serveurs distants
2. Ajouter de l'authentification
3. Créer une API Gateway pour gérer tous les backends
4. Support de multiples endpoints n8n configurables

## Conclusion

L'architecture microservice est maintenant opérationnelle pour trois agents:
- **Audit Interne**: Génération de tableaux d'audit structurés (LangGraph + Gemini)
- **NotebookLM**: Interaction avec NotebookLM via CLI (LangGraph + MCP)
- **n8n Workflow**: Exécution de workflows n8n externes (Direct API + parsing)

Les trois agents fonctionnent de manière indépendante, avec leurs propres backends, et s'intègrent parfaitement dans AIONUI sans utiliser d'agent conversationnel.

**Pour démarrer:**
```powershell
.\START_COMPLETE.ps1
```

**Pour tester:**
1. Sélectionnez l'agent souhaité dans AIONUI
2. Envoyez votre requête
3. Les résultats s'affichent directement sous forme structurée

🎉 **3 microservices opérationnels!**

## Statistiques

- **Backends créés:** 3
- **Ports utilisés:** 3456, 3457, 3458
- **Fichiers backend:** 6
- **Fichiers frontend:** 6
- **Scripts PowerShell:** 4
- **Presets configurés:** 3
- **Formats de réponse supportés:** 8+ (combinés)
- **Timeout total:** ~30 minutes (10 min × 3)
- **Clés API Gemini:** 8 (partagées entre Audit et NotebookLM)
