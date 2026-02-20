# Intégration UI NotebookLM dans Claraverse

Guide pour intégrer les fonctionnalités NotebookLM dans l'interface utilisateur React de Claraverse.

## Architecture Proposée

```
┌─────────────────────────────────────────────────────────────┐
│                    Claraverse UI (React)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Notebooks   │  │   Sources    │  │   Studio     │      │
│  │  Component   │  │  Component   │  │  Component   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              NotebookLM Service Layer (TypeScript)           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  API Client (fetch/axios) → MCP Tools                │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   MCP Server (Python)                        │
│              notebooklm-mcp (29 outils)                      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  NotebookLM API (Google)                     │
└─────────────────────────────────────────────────────────────┘
```

## Composants React à Créer

### 1. NotebookList Component

**Fichier**: `src/components/NotebookLM/NotebookList.tsx`

```typescript
import React, { useEffect, useState } from 'react';
import { notebookLMService } from '@/services/notebookLM';

interface Notebook {
  id: string;
  title: string;
  sourceCount: number;
  updatedAt: string;
}

export const NotebookList: React.FC = () => {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadNotebooks();
  }, []);

  const loadNotebooks = async () => {
    try {
      setLoading(true);
      const data = await notebookLMService.listNotebooks();
      setNotebooks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNotebook = async (title: string) => {
    try {
      await notebookLMService.createNotebook(title);
      await loadNotebooks();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div className="notebook-list">
      <h2>Mes Notebooks NotebookLM</h2>
      <button onClick={() => handleCreateNotebook('Nouveau Notebook')}>
        Créer un Notebook
      </button>
      <ul>
        {notebooks.map(notebook => (
          <li key={notebook.id}>
            <h3>{notebook.title}</h3>
            <p>{notebook.sourceCount} sources</p>
            <p>Mis à jour: {notebook.updatedAt}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
```

### 2. SourceManager Component

**Fichier**: `src/components/NotebookLM/SourceManager.tsx`

```typescript
import React, { useState } from 'react';
import { notebookLMService } from '@/services/notebookLM';

interface SourceManagerProps {
  notebookId: string;
}

export const SourceManager: React.FC<SourceManagerProps> = ({ notebookId }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddUrl = async () => {
    try {
      setLoading(true);
      await notebookLMService.addSource(notebookId, {
        type: 'url',
        url: url,
        wait: true
      });
      setUrl('');
      alert('Source ajoutée avec succès !');
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFile = async (file: File) => {
    try {
      setLoading(true);
      await notebookLMService.addSource(notebookId, {
        type: 'file',
        file: file,
        wait: true
      });
      alert('Fichier ajouté avec succès !');
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="source-manager">
      <h3>Ajouter des Sources</h3>
      
      <div className="add-url">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/article"
          disabled={loading}
        />
        <button onClick={handleAddUrl} disabled={loading || !url}>
          Ajouter URL
        </button>
      </div>

      <div className="add-file">
        <input
          type="file"
          accept=".pdf,.txt,.mp3,.wav,.m4a"
          onChange={(e) => e.target.files?.[0] && handleAddFile(e.target.files[0])}
          disabled={loading}
        />
      </div>
    </div>
  );
};
```

### 3. StudioGenerator Component

**Fichier**: `src/components/NotebookLM/StudioGenerator.tsx`

```typescript
import React, { useState } from 'react';
import { notebookLMService } from '@/services/notebookLM';

interface StudioGeneratorProps {
  notebookId: string;
}

type ContentType = 'audio' | 'video' | 'report' | 'quiz' | 'flashcards' | 'infographic';

export const StudioGenerator: React.FC<StudioGeneratorProps> = ({ notebookId }) => {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);

  const handleGenerate = async (type: ContentType) => {
    try {
      setGenerating(true);
      setProgress(`Génération de ${type} en cours...`);
      
      const result = await notebookLMService.createStudioContent(notebookId, {
        type: type,
        confirm: true
      });

      setProgress('Vérification du statut...');
      
      // Poll status
      const status = await notebookLMService.pollStudioStatus(notebookId);
      
      if (status.completed) {
        setProgress('Génération terminée !');
        alert(`${type} généré avec succès !`);
      }
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    } finally {
      setGenerating(false);
      setProgress(null);
    }
  };

  return (
    <div className="studio-generator">
      <h3>Générer du Contenu</h3>
      
      {progress && <div className="progress">{progress}</div>}
      
      <div className="content-types">
        <button 
          onClick={() => handleGenerate('audio')} 
          disabled={generating}
        >
          🎙️ Podcast Audio
        </button>
        
        <button 
          onClick={() => handleGenerate('video')} 
          disabled={generating}
        >
          🎥 Vidéo
        </button>
        
        <button 
          onClick={() => handleGenerate('report')} 
          disabled={generating}
        >
          📄 Rapport
        </button>
        
        <button 
          onClick={() => handleGenerate('quiz')} 
          disabled={generating}
        >
          ❓ Quiz
        </button>
        
        <button 
          onClick={() => handleGenerate('flashcards')} 
          disabled={generating}
        >
          🃏 Flashcards
        </button>
        
        <button 
          onClick={() => handleGenerate('infographic')} 
          disabled={generating}
        >
          📊 Infographie
        </button>
      </div>
    </div>
  );
};
```

### 4. ResearchPanel Component

**Fichier**: `src/components/NotebookLM/ResearchPanel.tsx`

```typescript
import React, { useState } from 'react';
import { notebookLMService } from '@/services/notebookLM';

interface ResearchPanelProps {
  notebookId: string;
}

export const ResearchPanel: React.FC<ResearchPanelProps> = ({ notebookId }) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'fast' | 'deep'>('fast');
  const [researching, setResearching] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);

  const handleStartResearch = async () => {
    try {
      setResearching(true);
      setProgress('Démarrage de la recherche...');
      
      const result = await notebookLMService.startResearch({
        query: query,
        notebookId: notebookId,
        mode: mode
      });

      setProgress('Recherche en cours...');
      
      // Poll status
      const status = await notebookLMService.pollResearchStatus(notebookId, {
        maxWait: mode === 'deep' ? 300 : 60
      });

      if (status.completed) {
        setProgress('Importation des sources...');
        await notebookLMService.importResearchSources(notebookId, status.taskId);
        setProgress('Recherche terminée !');
        alert(`${status.sourceCount} sources importées !`);
      }
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    } finally {
      setResearching(false);
      setProgress(null);
      setQuery('');
    }
  };

  return (
    <div className="research-panel">
      <h3>Recherche Web</h3>
      
      {progress && <div className="progress">{progress}</div>}
      
      <div className="research-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher sur le web..."
          disabled={researching}
        />
        
        <select 
          value={mode} 
          onChange={(e) => setMode(e.target.value as 'fast' | 'deep')}
          disabled={researching}
        >
          <option value="fast">Rapide (~30s, ~10 sources)</option>
          <option value="deep">Approfondie (~5min, ~40 sources)</option>
        </select>
        
        <button 
          onClick={handleStartResearch} 
          disabled={researching || !query}
        >
          Lancer la Recherche
        </button>
      </div>
    </div>
  );
};
```

## Service Layer

**Fichier**: `src/services/notebookLM.ts`

```typescript
import { mcpClient } from './mcpClient';

interface NotebookLMService {
  // Notebooks
  listNotebooks(): Promise<any[]>;
  createNotebook(title: string): Promise<any>;
  getNotebook(id: string): Promise<any>;
  deleteNotebook(id: string): Promise<void>;
  
  // Sources
  addSource(notebookId: string, options: any): Promise<any>;
  listSources(notebookId: string): Promise<any[]>;
  deleteSource(sourceId: string): Promise<void>;
  
  // Research
  startResearch(options: any): Promise<any>;
  pollResearchStatus(notebookId: string, options?: any): Promise<any>;
  importResearchSources(notebookId: string, taskId: string): Promise<void>;
  
  // Studio
  createStudioContent(notebookId: string, options: any): Promise<any>;
  pollStudioStatus(notebookId: string): Promise<any>;
  downloadArtifact(notebookId: string, artifactId: string): Promise<Blob>;
  
  // Chat
  queryNotebook(notebookId: string, query: string): Promise<any>;
}

class NotebookLMServiceImpl implements NotebookLMService {
  async listNotebooks() {
    return await mcpClient.call('mcp_notebooklm_mcp_notebook_list', {
      max_results: 100
    });
  }

  async createNotebook(title: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_notebook_create', {
      title: title
    });
  }

  async getNotebook(id: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_notebook_get', {
      notebook_id: id
    });
  }

  async deleteNotebook(id: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_notebook_delete', {
      notebook_id: id,
      confirm: true
    });
  }

  async addSource(notebookId: string, options: any) {
    return await mcpClient.call('mcp_notebooklm_mcp_source_add', {
      notebook_id: notebookId,
      source_type: options.type,
      url: options.url,
      text: options.text,
      file_path: options.file,
      wait: options.wait || false
    });
  }

  async listSources(notebookId: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_source_list_drive', {
      notebook_id: notebookId
    });
  }

  async deleteSource(sourceId: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_source_delete', {
      source_id: sourceId,
      confirm: true
    });
  }

  async startResearch(options: any) {
    return await mcpClient.call('mcp_notebooklm_mcp_research_start', {
      query: options.query,
      notebook_id: options.notebookId,
      mode: options.mode || 'fast',
      source: options.source || 'web'
    });
  }

  async pollResearchStatus(notebookId: string, options?: any) {
    return await mcpClient.call('mcp_notebooklm_mcp_research_status', {
      notebook_id: notebookId,
      max_wait: options?.maxWait || 300,
      poll_interval: options?.pollInterval || 30
    });
  }

  async importResearchSources(notebookId: string, taskId: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_research_import', {
      notebook_id: notebookId,
      task_id: taskId
    });
  }

  async createStudioContent(notebookId: string, options: any) {
    return await mcpClient.call('mcp_notebooklm_mcp_studio_create', {
      notebook_id: notebookId,
      artifact_type: options.type,
      confirm: options.confirm || false,
      ...options
    });
  }

  async pollStudioStatus(notebookId: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_studio_status', {
      notebook_id: notebookId
    });
  }

  async downloadArtifact(notebookId: string, artifactId: string) {
    const result = await mcpClient.call('mcp_notebooklm_mcp_download_artifact', {
      notebook_id: notebookId,
      artifact_id: artifactId,
      output_path: 'temp.file'
    });
    
    // Convert to Blob for download
    return new Blob([result.content]);
  }

  async queryNotebook(notebookId: string, query: string) {
    return await mcpClient.call('mcp_notebooklm_mcp_notebook_query', {
      notebook_id: notebookId,
      query: query
    });
  }
}

export const notebookLMService = new NotebookLMServiceImpl();
```

## MCP Client

**Fichier**: `src/services/mcpClient.ts`

```typescript
class MCPClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.MCP_SERVER_URL || 'http://localhost:3000/mcp';
  }

  async call(tool: string, params: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/call`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tool: tool,
        params: params
      })
    });

    if (!response.ok) {
      throw new Error(`MCP call failed: ${response.statusText}`);
    }

    return await response.json();
  }
}

export const mcpClient = new MCPClient();
```

## Routes React Router

**Fichier**: `src/routes/notebookLM.tsx`

```typescript
import { Route } from 'react-router-dom';
import { NotebookList } from '@/components/NotebookLM/NotebookList';
import { NotebookDetail } from '@/components/NotebookLM/NotebookDetail';

export const notebookLMRoutes = (
  <>
    <Route path="/notebooklm" element={<NotebookList />} />
    <Route path="/notebooklm/:id" element={<NotebookDetail />} />
  </>
);
```

## Menu Navigation

Ajouter dans le menu principal de Claraverse :

```typescript
<MenuItem icon={<BookIcon />} to="/notebooklm">
  NotebookLM
</MenuItem>
```

## Styles CSS

**Fichier**: `src/styles/notebookLM.css`

```css
.notebook-list {
  padding: 20px;
}

.notebook-list h2 {
  margin-bottom: 20px;
}

.notebook-list ul {
  list-style: none;
  padding: 0;
}

.notebook-list li {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.notebook-list li:hover {
  background-color: #f5f5f5;
}

.source-manager {
  margin: 20px 0;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.add-url {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.add-url input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.studio-generator {
  margin: 20px 0;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.content-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  margin-top: 15px;
}

.content-types button {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s;
}

.content-types button:hover:not(:disabled) {
  background-color: #007bff;
  color: white;
  border-color: #007bff;
}

.content-types button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.research-panel {
  margin: 20px 0;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.research-form {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.research-form input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.research-form select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.progress {
  padding: 10px;
  background-color: #e3f2fd;
  border-left: 4px solid #2196f3;
  margin-bottom: 15px;
  border-radius: 4px;
}
```

## Tests

**Fichier**: `src/components/NotebookLM/__tests__/NotebookList.test.tsx`

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { NotebookList } from '../NotebookList';
import { notebookLMService } from '@/services/notebookLM';

jest.mock('@/services/notebookLM');

describe('NotebookList', () => {
  it('should render notebooks', async () => {
    const mockNotebooks = [
      { id: '1', title: 'Test Notebook', sourceCount: 5, updatedAt: '2026-02-20' }
    ];
    
    (notebookLMService.listNotebooks as jest.Mock).mockResolvedValue(mockNotebooks);
    
    render(<NotebookList />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Notebook')).toBeInTheDocument();
    });
  });
});
```

## Prochaines Étapes

1. **Implémenter les composants de base**
   - NotebookList
   - SourceManager
   - StudioGenerator

2. **Créer le service layer**
   - notebookLMService
   - mcpClient

3. **Ajouter les routes**
   - /notebooklm
   - /notebooklm/:id

4. **Styliser les composants**
   - CSS/SCSS
   - Responsive design

5. **Ajouter les tests**
   - Unit tests
   - Integration tests

6. **Optimiser les performances**
   - Caching
   - Lazy loading
   - Pagination

7. **Ajouter les notifications**
   - Toast messages
   - Progress indicators
   - Error handling

8. **Documentation utilisateur**
   - Guides d'utilisation
   - Tutoriels
   - FAQ
