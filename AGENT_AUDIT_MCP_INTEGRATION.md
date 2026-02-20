# Intégration MCP de l'Agent Audit Interne

## Résumé

L'agent Audit Interne utilise maintenant un serveur MCP personnalisé pour appeler directement l'API LangGraph et retourner les tableaux formatés **sans passer par l'agent conversationnel**.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Utilisateur (AIONUI)                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│          Agent Gemini (avec instructions MCP)                │
│  - Reçoit la requête utilisateur                            │
│  - Appelle le tool MCP "execute_audit_program"             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Serveur MCP (mcp-server.ts)                     │
│  - Reçoit les paramètres d'audit                            │
│  - Appelle l'API LangGraph                                  │
│  - Convertit JSON → Markdown                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         API LangGraph (http://localhost:3456)                │
│  - Endpoint: POST /api/audit/execute                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│        Agent LangGraph (auditInterneAgent.ts)                │
│  - Workflow: Parse → Execute → Validate → Retry             │
│  - Structured Output (responseSchema)                       │
│  - 8 clés Gemini avec rotation                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Gemini 2.5 Flash API                      │
│  - Génération avec Structured Output                        │
│  - JSON 100% valide garanti                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Tableaux Markdown (retour direct)               │
│  - Table 1: Entête de mission                               │
│  - Table 2: Programme de travail (toutes les lignes)        │
│  - Aucun texte supplémentaire                              │
└─────────────────────────────────────────────────────────────┘
```

## Fichiers créés

### 1. Serveur MCP
**Fichier**: `src/agents/audit-interne/mcp-server.ts`

Serveur MCP qui expose le tool `execute_audit_program`:
- Appelle l'API LangGraph
- Convertit le JSON en tableaux markdown
- Retourne uniquement les tableaux

### 2. Configuration MCP
**Fichier**: `.kiro/settings/mcp-audit-interne.json`

Configuration du serveur MCP pour AIONUI:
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

### 3. Instructions de l'agent
**Fichiers**: 
- `assistant/audit-interne/audit-interne.md`
- `assistant/audit-interne/audit-interne.zh-CN.md`

Instructions mises à jour pour utiliser le tool MCP au lieu de générer du contenu.

### 4. Documentation
**Fichiers**:
- `src/agents/audit-interne/MCP_SETUP.md` - Guide de configuration
- `scripts/setup-audit-mcp.ps1` - Script de configuration automatique

## Installation

### Étape 1: Démarrer le serveur LangGraph

```powershell
.\scripts\start-audit-agent.ps1
```

Le serveur doit être accessible sur http://localhost:3456

### Étape 2: Configurer le MCP

```powershell
.\scripts\setup-audit-mcp.ps1
```

Ce script:
- Vérifie que le serveur LangGraph est actif
- Fusionne la configuration MCP avec la configuration principale
- Vérifie les dépendances (Node.js, ts-node, MCP SDK)

### Étape 3: Redémarrer AIONUI

Redémarrez AIONUI pour charger le nouveau serveur MCP.

### Étape 4: Tester

1. Sélectionnez l'agent "Audit Interne LangGraph"
2. Envoyez une requête:

```
[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle, anomalie courantes
[Directive] = Cibler les operations d'inventaire
[Nb de lignes] = 20
```

3. L'agent appellera automatiquement le tool MCP
4. Les tableaux seront affichés directement

## Avantages

### 1. Affichage direct
- Les tableaux sont générés par LangGraph et retournés directement
- Aucun traitement par l'agent conversationnel
- Pas de risque de modification ou d'ajout de texte

### 2. Performance
- Pas de double traitement
- Réponse immédiate après l'exécution LangGraph
- Même performance que l'interface standalone

### 3. Fiabilité
- Structured Output de Gemini garantit un JSON valide
- Validation Zod pour la sécurité des types
- Rotation automatique de 8 clés API

### 4. Cohérence
- Même logique que l'interface standalone
- Même format de tableaux
- Même gestion des erreurs

### 5. Simplicité
- Configuration MCP simple
- Auto-approbation du tool (pas de confirmation)
- Instructions claires pour l'agent

## Format de réponse

L'agent retourne **UNIQUEMENT** deux tableaux markdown:

### Table 1 - Entête de mission
```markdown
| Etape de mission | Norme | Méthode | Reference |
|---|---|---|---|
| Programme de travail | 13.6 Programme de travail | Méthode des contrôles clés par les risques | Programme-001 |
```

### Table 2 - Programme de travail
```markdown
| no | tâches clés | Point de controle | Risque | objectif de controle | anomalie courantes |
|---|---|---|---|---|---|
| 1 | Planifier l'inventaire | Existence d'une procédure | Détournement de fonds | Assurer la surprise | Inventaire non inopiné |
| 2 | Compter les espèces | Exactitude du comptage | Erreurs de comptage | Vérifier l'exactitude | Différences non expliquées |
| ... | ... | ... | ... | ... | ... |
```

**Aucun texte supplémentaire:**
- ❌ Pas de "Voici les tableaux..."
- ❌ Pas de "Table 1:" ou "Table 2:"
- ❌ Pas de commentaires ou explications
- ❌ Pas de réflexions intermédiaires
- ✅ Uniquement les tableaux

## Dépannage

### Le tool MCP n'est pas disponible

1. Vérifiez que le serveur MCP est configuré dans `.kiro/settings/mcp.json`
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

1. Vérifiez que les instructions dans `assistant/audit-interne/audit-interne.md` contiennent `<critical_instructions>`
2. Vérifiez que le tool est dans `autoApprove`
3. Redémarrez AIONUI

### Erreur ts-node

Installez ts-node globalement:
```powershell
npm install -g ts-node typescript
```

## Comparaison avec l'interface standalone

| Aspect | Interface Standalone | Intégration MCP AIONUI |
|--------|---------------------|------------------------|
| **Accès** | http://localhost:3456 | Dans AIONUI |
| **Configuration** | Panneau latéral | Message texte |
| **Affichage** | Tableaux HTML | Tableaux Markdown |
| **Historique** | Non persistant | Persistant dans AIONUI |
| **Workflow** | API directe | Via MCP tool |
| **Performance** | Identique | Identique |
| **Validation** | Identique | Identique |

## Prochaines étapes

1. ✅ Serveur MCP créé
2. ✅ Configuration MCP créée
3. ✅ Instructions de l'agent mises à jour
4. ✅ Documentation complète
5. ⏳ Tester dans AIONUI
6. ⏳ Vérifier l'affichage des tableaux
7. ⏳ Valider avec différents processus d'audit

## Ressources

- [Guide de configuration MCP](src/agents/audit-interne/MCP_SETUP.md)
- [Documentation complète](src/agents/audit-interne/README.md)
- [Structured Output](AGENT_AUDIT_STRUCTURED_OUTPUT.md)
- [Guide d'intégration](GUIDE_INTEGRATION_AUDIT_AGENT.md)

## Conclusion

L'intégration MCP permet d'utiliser l'agent Audit Interne directement dans AIONUI avec un affichage direct des tableaux, sans passer par l'agent conversationnel. C'est la solution optimale pour votre cas d'usage.
