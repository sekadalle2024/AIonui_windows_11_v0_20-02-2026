import express from 'express';
import cors from 'cors';
import path from 'path';

const app: any = express();
const PORT = 3456;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Import dynamique de l'agent
let AuditInterneAgent: any;
try {
  const module = require('./auditInterneAgent');
  AuditInterneAgent = module.AuditInterneAgent || module.default;
} catch (error) {
  console.error('Erreur lors du chargement de l\'agent:', error);
  process.exit(1);
}

// Instance de l'agent
const auditAgent = new AuditInterneAgent();

/**
 * Route principale - Interface HTML
 */
app.get('/', (req: any, res: any) => {
  res.sendFile(path.join(__dirname, 'public', 'audit-chat.html'));
});

/**
 * API - Exécuter l'agent d'audit
 */
app.post('/api/audit/execute', async (req: any, res: any) => {
  try {
    const { userMessage, model } = req.body;

    if (!userMessage) {
      return res.status(400).json({
        success: false,
        error: 'Le paramètre userMessage est requis',
      });
    }

    // Changer le modèle si spécifié
    if (model) {
      auditAgent.setModel(model);
    }

    console.log('\n📨 Nouvelle requête reçue');
    console.log('Message:', userMessage.substring(0, 100) + '...');
    if (model) {
      console.log('Modèle:', model);
    }

    const startTime = Date.now();
    const result = await auditAgent.execute(userMessage);
    const executionTime = Date.now() - startTime;

    if (result) {
      console.log(`✅ Succès en ${executionTime}ms`);
      
      return res.json({
        success: true,
        data: result,
        executionTime,
        timestamp: new Date().toISOString(),
      });
    } else {
      console.log('❌ Échec de la validation');
      
      return res.status(500).json({
        success: false,
        error: 'Échec de la validation du JSON après plusieurs tentatives',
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
app.get('/api/health', (req: any, res: any) => {
  res.json({
    status: 'ok',
    service: 'Audit Interne Agent',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

/**
 * API - Informations sur l'agent
 */
app.get('/api/audit/info', (req: any, res: any) => {
  res.json({
    name: 'Agent Audit Interne LangGraph',
    version: '1.0.0',
    features: [
      'Workflow LangGraph avec retry automatique',
      'Validation JSON avec Zod',
      'Rotation de 8 clés API Gemini',
      'Limite de 5 requêtes/minute par clé',
      'Support des prompts d\'audit complexes',
    ],
    models: ['gemini-2.0-flash-exp'],
    maxRetries: 3,
    apiKeysCount: 8,
  });
});

/**
 * Démarrage du serveur
 */
app.listen(PORT, () => {
  console.log('\n🚀 Serveur Agent Audit Interne démarré');
  console.log('=' .repeat(60));
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🔗 API: http://localhost:${PORT}/api/audit/execute`);
  console.log(`💚 Health: http://localhost:${PORT}/api/health`);
  console.log('=' .repeat(60));
  console.log('\n✨ Prêt à recevoir des requêtes d\'audit!\n');
});

export default app;
