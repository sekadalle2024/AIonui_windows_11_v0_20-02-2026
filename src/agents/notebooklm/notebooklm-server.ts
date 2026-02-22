import express from 'express';
import cors from 'cors';
import path from 'path';
import { NotebookLMWorkflow } from './notebooklmWorkflow';

const app: any = express();
const PORT = 3457;

// Middleware
app.use(cors());
app.use(express.json());

// Instance du workflow
const workflow = new NotebookLMWorkflow();

/**
 * API - Exécuter le workflow NotebookLM
 */
app.post('/api/notebooklm/execute', async (req: any, res: any) => {
  try {
    const { userMessage, model } = req.body;

    if (!userMessage) {
      return res.status(400).json({
        success: false,
        error: 'Le paramètre userMessage est requis',
      });
    }

    console.log('\n📨 Nouvelle requête NotebookLM');
    console.log('Message:', userMessage.substring(0, 100) + '...');
    if (model) {
      console.log('Modèle:', model);
    }

    const startTime = Date.now();
    const result = await workflow.execute(userMessage, model);
    const executionTime = Date.now() - startTime;

    if (result.success) {
      console.log(`✅ Succès en ${executionTime}ms`);
      
      return res.json({
        success: true,
        data: result.data,
        executionTime,
        timestamp: new Date().toISOString(),
      });
    } else {
      console.log('❌ Échec:', result.error);
      
      return res.status(500).json({
        success: false,
        error: result.error,
        executionTime,
      });
    }
  } catch (error: any) {
    console.error('❌ Erreur serveur:', error.message);
    
    return res.status(500).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

/**
 * API - Health check
 */
app.get('/health', (req: any, res: any) => {
  res.json({
    status: 'ok',
    service: 'NotebookLM Agent',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

/**
 * API - Informations sur l'agent
 */
app.get('/api/notebooklm/info', (req: any, res: any) => {
  res.json({
    name: 'Agent NotebookLM LangGraph',
    version: '1.0.0',
    features: [
      'Workflow LangGraph à 3 nodes',
      'Query Analyst avec fuzzy matching',
      'CLI Executor pour NotebookLM',
      'Validator avec Structured Output',
      'Support des requêtes complexes',
    ],
    models: ['gemini-2.0-flash-exp', 'gemini-2.5-flash'],
    nodes: ['Query Analyst', 'CLI Executor', 'Validator'],
  });
});

/**
 * Démarrage du serveur
 */
app.listen(PORT, () => {
  console.log('\n🚀 Serveur Agent NotebookLM démarré');
  console.log('=' .repeat(60));
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🔗 API: http://localhost:${PORT}/api/notebooklm/execute`);
  console.log(`💚 Health: http://localhost:${PORT}/health`);
  console.log('=' .repeat(60));
  console.log('\n✨ Prêt à recevoir des requêtes NotebookLM!\n');
});

export default app;
