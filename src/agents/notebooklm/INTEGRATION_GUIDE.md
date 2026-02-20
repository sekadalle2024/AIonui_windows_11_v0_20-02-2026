# NotebookLM Agent - Integration Guide for Claraverse

## ✅ Status

The TypeScript NotebookLM agent is **fully functional** and tested. It executes CLI commands quickly (<5 seconds) compared to the previous skill approach (>5 minutes).

## 🎯 Integration Options

### Option 1: IPC (Recommended for Electron)

Best for Claraverse since it's an Electron app.

#### Main Process (`src/main/index.ts` or similar)

```typescript
import { ipcMain } from 'electron';
import { notebooklmAgent } from '../agents/notebooklm';

// Register IPC handler
ipcMain.handle('notebooklm:execute', async (event, message: string) => {
  try {
    const result = await notebooklmAgent.processRequest(message);
    return { success: true, result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});
```

#### Renderer Process (React Component)

```typescript
// src/renderer/components/NotebookLMChat.tsx
import React, { useState } from 'react';

export const NotebookLMChat: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await window.electron.ipcRenderer.invoke(
        'notebooklm:execute',
        input
      );
      
      if (response.success) {
        setOutput(response.result);
      } else {
        setOutput(`Error: ${response.error}`);
      }
    } catch (error: any) {
      setOutput(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="notebooklm-chat">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="List my notebooks, Create notebook 'Title', etc."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : 'Send'}
        </button>
      </form>
      
      <pre className="output">{output}</pre>
    </div>
  );
};
```

#### Preload Script (`src/preload/index.ts`)

```typescript
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  ipcRenderer: {
    invoke: (channel: string, ...args: any[]) => ipcRenderer.invoke(channel, ...args),
  },
});
```

### Option 2: REST API

If you want to expose NotebookLM as a service.

```typescript
// src/server/notebooklm-api.ts
import express from 'express';
import { notebooklmAgent } from '../agents/notebooklm';

const app = express();
app.use(express.json());

app.post('/api/notebooklm', async (req, res) => {
  try {
    const { message } = req.body;
    const result = await notebooklmAgent.processRequest(message);
    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export function startNotebookLMAPI(port: number = 3001) {
  app.listen(port, () => {
    console.log(`NotebookLM API running on http://localhost:${port}`);
  });
}
```

### Option 3: WebSocket

For real-time streaming of long operations.

```typescript
// src/server/notebooklm-ws.ts
import { WebSocketServer } from 'ws';
import { notebooklmAgent } from '../agents/notebooklm';

export function startNotebookLMWebSocket(port: number = 8080) {
  const wss = new WebSocketServer({ port });

  wss.on('connection', (ws) => {
    console.log('NotebookLM WebSocket client connected');

    ws.on('message', async (message) => {
      try {
        const request = message.toString();
        const result = await notebooklmAgent.processRequest(request);
        ws.send(JSON.stringify({ success: true, result }));
      } catch (error: any) {
        ws.send(JSON.stringify({ success: false, error: error.message }));
      }
    });

    ws.on('close', () => {
      console.log('NotebookLM WebSocket client disconnected');
    });
  });

  console.log(`NotebookLM WebSocket running on ws://localhost:${port}`);
}
```

## 🚀 Quick Start

### 1. Test the Agent

```bash
# Run the demo
npx ts-node src/agents/notebooklm/demo.ts

# Or run tests
npx ts-node src/agents/notebooklm/test.ts
```

### 2. Choose Integration Method

For Claraverse (Electron app), use **Option 1: IPC**.

### 3. Add UI Components

Create React components in `src/renderer/components/` to interact with the agent.

### 4. Register IPC Handlers

Add the IPC handler in your main process entry point.

## 📝 Available Commands

The agent understands natural language:

### Notebooks
- `"List my notebooks"`
- `"Create notebook 'AI Research 2026'"`

### Research
- `"Research 'AI trends 2026'"`
- `"Search for 'quantum computing'"`

### Content Generation
- `"Generate podcast for notebook <id>"`
- `"Create video for notebook <id>"`
- `"Generate report for notebook <id>"`

### Status & Queries
- `"Check status of notebook <id>"`
- `"Query notebook <id> 'What are the main findings?'"`

### Authentication
- `"Check auth"`

## 🔧 Configuration

The agent uses these defaults (in `notebooklmAgent.ts`):

```typescript
this.nlmPath = 'C:\\Users\\LEADER\\AppData\\Roaming\\Python\\Python314\\Scripts';
this.pythonEncoding = 'utf-8';
```

To customize, modify the constructor or pass config:

```typescript
export class NotebookLMTool {
  constructor(config?: { nlmPath?: string; pythonEncoding?: string }) {
    this.nlmPath = config?.nlmPath || 'C:\\Users\\LEADER\\AppData\\Roaming\\Python\\Python314\\Scripts';
    this.pythonEncoding = config?.pythonEncoding || 'utf-8';
  }
}
```

## 🎨 UI Examples

### Simple Chat Interface

```tsx
<div className="notebooklm-panel">
  <h2>NotebookLM Assistant</h2>
  <div className="chat-history">
    {messages.map((msg, i) => (
      <div key={i} className={msg.role}>
        <p>{msg.content}</p>
      </div>
    ))}
  </div>
  <form onSubmit={handleSubmit}>
    <input
      type="text"
      placeholder="Ask me anything about NotebookLM..."
      value={input}
      onChange={(e) => setInput(e.target.value)}
    />
    <button type="submit">Send</button>
  </form>
</div>
```

### Notebook List View

```tsx
<div className="notebook-list">
  <button onClick={() => execute('List my notebooks')}>
    Refresh Notebooks
  </button>
  {notebooks.map((nb) => (
    <div key={nb.id} className="notebook-card">
      <h3>{nb.title}</h3>
      <p>{nb.source_count} sources</p>
      <button onClick={() => execute(`Check status of notebook ${nb.id}`)}>
        Check Status
      </button>
      <button onClick={() => execute(`Generate podcast for notebook ${nb.id}`)}>
        Generate Podcast
      </button>
    </div>
  ))}
</div>
```

## 🔐 Authentication

The agent requires NotebookLM authentication. If auth expires:

```bash
# Re-authenticate
$env:PATH += ";C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
$env:PYTHONIOENCODING = "utf-8"
nlm login
```

Or add a UI button:

```typescript
const handleReauth = async () => {
  // Execute login command
  await window.electron.ipcRenderer.invoke('notebooklm:reauth');
};
```

## 📊 Error Handling

```typescript
try {
  const result = await notebooklmAgent.processRequest(message);
  // Handle success
} catch (error: any) {
  if (error.message.includes('Authentication expired')) {
    // Prompt user to re-authenticate
    showReauthDialog();
  } else if (error.message.includes('timeout')) {
    // Handle timeout
    showTimeoutMessage();
  } else {
    // Generic error
    showError(error.message);
  }
}
```

## 🚦 Next Steps

1. ✅ Agent is working and tested
2. Choose integration method (IPC recommended)
3. Add IPC handlers to main process
4. Create React UI components
5. Test end-to-end in Claraverse
6. Optional: Add LangGraph.js for complex workflows

## 📚 Resources

- **Agent Code**: `src/agents/notebooklm/notebooklmAgent.ts`
- **Tests**: `src/agents/notebooklm/test.ts`
- **Demo**: `src/agents/notebooklm/demo.ts`
- **CLI Docs**: Run `nlm --ai` for full CLI reference
- **MCP Tools**: Available but not needed (agent uses CLI directly)

## 🎯 Performance

- **Previous approach (skill)**: >5 minutes, often failed
- **Current approach (agent)**: <5 seconds, reliable
- **Timeout**: 120 seconds per command
- **Buffer**: 10 MB for large outputs

## 💡 Tips

1. Use `executeWithArgs()` for commands with spaces in arguments
2. Parse JSON responses with `--json` flag where supported
3. Save notebook IDs for subsequent operations
4. Use `--confirm` for destructive operations
5. Check auth status before long operations
