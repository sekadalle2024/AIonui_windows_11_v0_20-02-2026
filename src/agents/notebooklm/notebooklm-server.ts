/**
 * NotebookLM Microservice Backend
 * Port: 3457
 * Architecture: 3-node LangGraph workflow
 */

import express from 'express';
import cors from 'cors';
import { NotebookLMWorkflow } from './notebooklmWorkflow';

const app = express();
const PORT = 3457;

app.use(cors());
app.use(express.json());

const workflow = new NotebookLMWorkflow();

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notebooklm-backend', port: PORT });
});

/**
 * Execute NotebookLM workflow
 * POST /api/notebooklm/execute
 * Body: { userMessage: string, model?: string }
 */
app.post('/api/notebooklm/execute', async (req, res) => {
  try {
    const { userMessage, model } = req.body;

    if (!userMessage || typeof userMessage !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'userMessage is required and must be a string',
      });
    }

    console.log('📥 Received request:', { userMessage, model });
    console.log('🔄 Starting 3-node workflow...');

    // Execute workflow
    const result = await workflow.execute(userMessage, model);

    console.log('✅ Workflow completed successfully');

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('❌ Workflow error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log('🚀 NotebookLM Backend Server');
  console.log('=' .repeat(60));
  console.log(`📡 Listening on http://localhost:${PORT}`);
  console.log('📋 Endpoints:');
  console.log(`   GET  /health - Health check`);
  console.log(`   POST /api/notebooklm/execute - Execute workflow`);
  console.log('=' .repeat(60));
});
