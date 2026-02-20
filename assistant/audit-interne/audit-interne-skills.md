# Agent Audit Interne - Skills & Capabilities

## Quick Start

The Audit Interne agent is accessible at **http://localhost:3456** when the server is running.

Start the server with:
```powershell
.\scripts\start-audit-agent.ps1
```

## Core Skills

### 1. Generate Audit Work Programs

Create comprehensive audit programs with customizable parameters:

**Parameters**:
- `[Command]`: Type of document (default: "Programme de travail")
- `[Processus]`: Audit process (e.g., "inventaire de caisse", "achats", "ventes")
- `[Modele]`: Base columns (e.g., "Point de controle, Risque, assertion")
- `[Extension]`: Additional columns (e.g., "objectif de controle, anomalie courantes")
- `[Directive]`: Specific focus (e.g., "Cibler les operations d'inventaire")
- `[Nb de lignes]`: Number of audit lines (recommended: 10-20)

**Example**:
```
[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle, anomalie courantes
[Directive] = Cibler les operations d'inventaire
[Nb de lignes] = 20
```

### 2. Structured Output Validation

- **100% valid JSON** guaranteed through Gemini Structured Output
- **Zod schema validation** for type safety
- **Automatic retry** with API key rotation (up to 3 attempts)
- **No manual post-processing** required

### 3. Multi-Process Support

Generate audit programs for various processes:
- **Cash Management**: inventaire de caisse, gestion de trésorerie
- **Purchases**: achats, fournisseurs, approvisionnements
- **Sales**: ventes, clients, facturation
- **Payroll**: paie, ressources humaines
- **Inventory**: stocks, inventaires
- **Fixed Assets**: immobilisations
- **Accounting**: comptabilité générale, clôture

### 4. Customizable Columns

Choose from standard audit columns:
- **Point de controle**: Control points to verify
- **Risque**: Associated risks
- **contrôle audit**: Audit procedures
- **objectif de controle**: Control objectives
- **assertion**: Financial statement assertions
- **anomalie courantes**: Common anomalies to look for
- **Document**: Supporting documentation required

### 5. API Integration

**REST API Endpoint**: `POST http://localhost:3456/api/audit/execute`

**Request Body**:
```json
{
  "userMessage": "[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Modele] : Point de controle, Risque\n[Nb de lignes] = 10",
  "model": "gemini-2.5-flash"
}
```

**Response**:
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
            "Risque": "..."
          }
        ]
      }
    ]
  },
  "executionTime": 15000,
  "timestamp": "2026-02-20T..."
}
```

## Advanced Features

### LangGraph Workflow

The agent uses a sophisticated LangGraph workflow:

1. **Parse Input**: Extract parameters from user message
2. **Execute Prompt**: Call Gemini API with Structured Output schema
3. **Validate JSON**: Zod schema validation
4. **Retry Logic**: Automatic retry with different API key
5. **Finalize**: Return validated response

### API Key Management

- **8 Gemini API keys** configured
- **Automatic rotation** for load balancing
- **Rate limiting**: 5 requests/minute per key
- **Total capacity**: 40 requests/minute

### Performance Metrics

- **5 lines**: ~10 seconds
- **10 lines**: ~15 seconds
- **20 lines**: ~30-35 seconds
- **Success rate**: 100% (with Structured Output)

## Usage Examples

### Example 1: Cash Inventory Audit

```
[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle, anomalie courantes, contrôle audit
[Directive] = Cibler les operations d'inventaire physique et de rapprochement
[Nb de lignes] = 20
```

**Result**: 20-line comprehensive cash inventory audit program

### Example 2: Purchase Process Audit

```
[Command] = Programme de travail
[Processus] = achats
[Modele] : Point de controle, Risque, contrôle audit
[Extension] = Document, assertion
[Directive] = Focus sur la séparation des tâches et les autorisations
[Nb de lignes] = 15
```

**Result**: 15-line purchase process audit program

### Example 3: Payroll Audit

```
[Command] = Programme de travail
[Processus] = paie
[Modele] : Point de controle, Risque, assertion
[Extension] = objectif de controle, anomalie courantes
[Directive] = Contrôles clés de la paie et conformité légale
[Nb de lignes] = 12
```

**Result**: 12-line payroll audit program

## Integration Methods

### Method 1: Web Interface

1. Start server: `.\scripts\start-audit-agent.ps1`
2. Open browser: http://localhost:3456
3. Configure parameters in the left panel
4. Click "Exécuter l'Agent"
5. View results in table format

### Method 2: API Call

```javascript
const response = await fetch('http://localhost:3456/api/audit/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userMessage: `[Command] = Programme de travail
[Processus] = inventaire de caisse
[Nb de lignes] = 10`,
    model: 'gemini-2.5-flash'
  })
});

const result = await response.json();
console.log(result.data);
```

### Method 3: Direct Import

```typescript
import { AuditInterneAgent } from './agents/audit-interne/auditInterneAgent';

const agent = new AuditInterneAgent();
agent.setModel('gemini-2.5-flash');

const result = await agent.execute(`
[Command] = Programme de travail
[Processus] = inventaire de caisse
[Nb de lignes] = 10
`);

console.log(result);
```

## Best Practices

1. **Start with 10-20 lines** for optimal performance
2. **Use specific process names** for better results
3. **Configure relevant columns** for your audit context
4. **Use directives** to focus on specific operations
5. **Test with small requests** before scaling up
6. **Monitor API usage** to stay within rate limits

## Troubleshooting

### Server Won't Start
- Check if port 3456 is available
- Verify Node.js version (18+ required)
- Check TypeScript compilation errors

### Validation Errors
- Reduce number of lines
- Simplify column configuration
- Check API key validity

### Timeout Issues
- Increase timeout for large requests
- Reduce number of lines
- Check network connectivity

### Encoding Problems
- Ensure UTF-8 encoding
- Check French character support
- Verify file encoding in editor

## Documentation

- **Full README**: `src/agents/audit-interne/README.md`
- **Integration Guide**: `GUIDE_INTEGRATION_AUDIT_AGENT.md`
- **Success Report**: `AGENT_AUDIT_SUCCES.md`
- **Structured Output**: `AGENT_AUDIT_STRUCTURED_OUTPUT.md`

