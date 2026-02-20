# Démarrage d'AIONUI avec l'Agent Audit Interne

## Commande pour démarrer AIONUI

```powershell
npm start
```

## Ce qui va se passer

1. AIONUI va démarrer
2. Le serveur MCP pour l'agent Audit Interne sera chargé automatiquement
3. L'agent "Audit Interne LangGraph" sera disponible dans le menu

## Utilisation dans AIONUI

### 1. Sélectionner l'agent
Dans le menu des agents, sélectionnez **"Audit Interne LangGraph"** (icône 🔍)

### 2. Envoyer une requête d'audit
Exemple de requête:

```
[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle, anomalie courantes
[Directive] = Cibler les operations d'inventaire
[Nb de lignes] = 10
```

### 3. Résultat attendu
L'agent retournera **UNIQUEMENT** deux tableaux markdown:

**Table 1 - Entête:**
| Etape de mission | Norme | Méthode | Reference |
|---|---|---|---|
| Programme de travail | 13.6 Programme de travail | Méthode des contrôles clés par les risques | Programme-001 |

**Table 2 - Programme:**
| no | tâches clés | Point de controle | Risque | objectif de controle | anomalie courantes |
|---|---|---|---|---|---|
| 1 | ... | ... | ... | ... | ... |
| 2 | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... |

**Aucun texte supplémentaire** - Pas de commentaires, pas de titres, pas d'explications.

## Configuration MCP

Le serveur MCP est configuré dans `.kiro/settings/mcp.json`:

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

## Vérification

Si l'agent ne fonctionne pas:

1. Vérifiez que le serveur MCP est chargé dans les paramètres AIONUI
2. Redémarrez AIONUI
3. Vérifiez les logs MCP dans AIONUI

## Architecture

```
AIONUI (npm start)
    ↓
Agent "Audit Interne LangGraph"
    ↓
Serveur MCP (mcp-server.ts) - démarre automatiquement
    ↓
Agent LangGraph (auditInterneAgent.ts)
    ↓
Gemini API (8 clés avec rotation)
    ↓
Tableaux Markdown (retour direct)
```

## Avantages

- ✅ Intégré dans AIONUI
- ✅ Affichage direct des tableaux
- ✅ Pas de serveur externe à démarrer
- ✅ Historique des conversations
- ✅ 100% validation JSON (Structured Output)
- ✅ Rotation de 8 clés API Gemini

## Prêt à tester!

Lancez simplement `npm start` et testez l'agent dans AIONUI.
