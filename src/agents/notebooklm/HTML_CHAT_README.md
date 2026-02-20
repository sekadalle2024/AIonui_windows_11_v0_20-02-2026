# NotebookLM Chat - Interface HTML

Interface web de chat pour l'agent NotebookLM avec serveur Express.

## 🚀 Démarrage Rapide

### 1. Démarrer le serveur

```bash
npx ts-node src/agents/notebooklm/start-chat-server.ts
```

### 2. Ouvrir le navigateur

Ouvrez votre navigateur à l'adresse:
```
http://localhost:3030
```

### 3. Commencer à chatter!

Essayez ces commandes:
- `help` - Afficher l'aide
- `list my notebooks` - Lister vos notebooks
- `create notebook 'Test Chat'` - Créer un notebook
- `research 'AI trends 2026'` - Lancer une recherche

## 📁 Structure des Fichiers

```
src/agents/notebooklm/
├── chat-server.ts              # Serveur Express
├── start-chat-server.ts        # Script de démarrage
├── public/
│   └── chat.html              # Interface HTML du chat
├── simple-chat.ts             # Agent de chat
└── notebooklmAgent.ts         # Outil NotebookLM CLI
```

## 🎨 Fonctionnalités de l'Interface

### Design
- Interface moderne et responsive
- Gradient violet/bleu
- Animations fluides
- Indicateur de frappe
- Messages avec timestamps

### Actions Rapides
- **Help** - Afficher l'aide
- **List Notebooks** - Lister les notebooks
- **Create Notebook** - Créer un notebook

### Gestion d'Erreurs
- Messages d'erreur clairs
- Reconnexion automatique
- Validation des entrées

## 🔧 Configuration

### Port du Serveur

Par défaut: `3030`

Pour changer le port, modifiez `chat-server.ts`:

```typescript
const PORT = 3030; // Changez ici
```

### CORS

Le serveur accepte les requêtes de toutes les origines. Pour restreindre:

```typescript
app.use(cors({
  origin: 'http://localhost:3000' // Votre origine
}));
```

## 📡 API Endpoints

### POST /api/chat

Envoyer un message au chat agent.

**Request:**
```json
{
  "message": "list my notebooks"
}
```

**Response:**
```json
{
  "success": true,
  "response": "📚 Your notebooks:\n[...]",
  "timestamp": "2026-02-20T12:00:00.000Z"
}
```

### GET /api/health

Vérifier l'état du serveur.

**Response:**
```json
{
  "status": "ok",
  "service": "NotebookLM Chat Server",
  "timestamp": "2026-02-20T12:00:00.000Z"
}
```

## 💬 Exemples de Conversations

### Exemple 1: Lister les Notebooks

```
You: list my notebooks

Agent: 📚 Your notebooks:
[
  {
    "id": "abc123-...",
    "title": "AI Research 2026",
    "source_count": 3
  },
  ...
]
```

### Exemple 2: Créer un Notebook

```
You: create notebook 'Machine Learning Study'

Agent: ✅ Notebook created!
✓ Created notebook: Machine Learning Study
  ID: def456-...

💡 Notebook ID saved. You can now use "generate podcast" without specifying the ID.
```

### Exemple 3: Recherche

```
You: research 'quantum computing'

Agent: 🔍 Research started!
✓ Created notebook: Research: quantum computing
✓ Fast research mode initiated
💡 Notebook ID: xyz789-...
You can now check status or generate content.
```

## 🎯 Intégration dans Claraverse

### Option 1: Iframe

```html
<iframe 
  src="http://localhost:3030" 
  width="100%" 
  height="600px"
  frameborder="0"
></iframe>
```

### Option 2: Fetch API

```typescript
async function sendMessage(message: string) {
  const response = await fetch('http://localhost:3030/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  
  const data = await response.json();
  return data.response;
}
```

### Option 3: WebSocket (Future)

Pour des mises à jour en temps réel, considérez l'ajout de WebSocket:

```typescript
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  ws.on('message', async (message) => {
    const response = await chat.chat(message.toString());
    ws.send(response);
  });
});
```

## 🔐 Sécurité

### Production

Pour la production, ajoutez:

1. **Rate Limiting**
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limite par IP
});

app.use('/api/', limiter);
```

2. **Authentication**
```typescript
import jwt from 'jsonwebtoken';

app.use('/api/chat', authenticateToken);

function authenticateToken(req, res, next) {
  const token = req.headers['authorization'];
  // Vérifier le token
  next();
}
```

3. **HTTPS**
```typescript
import https from 'https';
import fs from 'fs';

const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

https.createServer(options, app).listen(443);
```

## 🐛 Dépannage

### Le serveur ne démarre pas

```bash
# Vérifier si le port est déjà utilisé
netstat -ano | findstr :3030

# Tuer le processus si nécessaire
taskkill /PID <PID> /F
```

### Erreur CORS

Si vous accédez depuis un autre domaine:

```typescript
app.use(cors({
  origin: '*', // Ou votre domaine spécifique
  credentials: true
}));
```

### NotebookLM Authentication Expired

```bash
# Ré-authentifier
nlm login
```

### Gemini CLI Unavailable

Le chat fonctionne quand même avec le fallback pattern matching:
```
⚠️  Gemini CLI unavailable, using pattern matching
```

## 📊 Performance

| Composant | Temps | Notes |
|-----------|-------|-------|
| **Serveur Express** | <10ms | Traitement de la requête |
| **Gemini CLI** | ~1-3s | Compréhension NLU |
| **Pattern Matching** | <100ms | Fallback |
| **NotebookLM CLI** | ~2-5s | Exécution commande |
| **Total** | ~3-8s | Dépend de la commande |

## 🎨 Personnalisation

### Changer les Couleurs

Dans `chat.html`, modifiez les gradients:

```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
/* Changez en: */
background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
```

### Ajouter des Actions Rapides

```html
<button class="quick-action" onclick="sendQuickMessage('votre commande')">
  🎯 Votre Action
</button>
```

### Modifier le Style des Messages

```css
.message.user .message-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* Personnalisez ici */
}
```

## 📝 Logs

Le serveur affiche les logs dans la console:

```
📩 Received: list my notebooks
📤 Response: 📚 Your notebooks:...
```

Pour des logs plus détaillés:

```typescript
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body);
  next();
});
```

## 🚀 Déploiement

### Développement

```bash
npx ts-node src/agents/notebooklm/start-chat-server.ts
```

### Production

```bash
# Compiler TypeScript
npx tsc src/agents/notebooklm/chat-server.ts

# Démarrer avec Node
node src/agents/notebooklm/chat-server.js
```

### Docker (Optionnel)

```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx tsc
EXPOSE 3030
CMD ["node", "src/agents/notebooklm/chat-server.js"]
```

## 📚 Ressources

- **Serveur**: `src/agents/notebooklm/chat-server.ts`
- **Interface**: `src/agents/notebooklm/public/chat.html`
- **Agent**: `src/agents/notebooklm/simple-chat.ts`
- **Documentation**: `src/agents/notebooklm/CHAT_README.md`

## ✅ Checklist

- [x] Serveur Express créé
- [x] Interface HTML responsive
- [x] API REST fonctionnelle
- [x] Gestion d'erreurs
- [x] Actions rapides
- [x] Indicateur de frappe
- [x] Documentation complète
- [ ] WebSocket pour temps réel
- [ ] Authentification
- [ ] Rate limiting
- [ ] Historique persistant

## 🎉 Conclusion

L'interface HTML de chat est **prête à l'emploi** et peut être:
- Utilisée en standalone
- Intégrée dans Claraverse
- Déployée en production (avec sécurité ajoutée)

**Pour démarrer**: `npx ts-node src/agents/notebooklm/start-chat-server.ts`
