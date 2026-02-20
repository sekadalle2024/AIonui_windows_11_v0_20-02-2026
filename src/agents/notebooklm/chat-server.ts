import express from 'express';
import cors from 'cors';
import path from 'path';
import SimpleNotebookLMChat from './simple-chat';

/**
 * Express server for NotebookLM Chat
 */
const app = express();
const PORT = 3030;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Create chat instance
const chat = new SimpleNotebookLMChat();

// API endpoint for chat
app.post('/api/chat', async (req, res) => {
  try {
    const { message, structured = false } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    console.log(`📩 Received: ${message}`);
    
    if (structured) {
      // Return structured response for frontend formatting
      const response = await chat.chatStructured(message);
      console.log(`📤 Structured response:`, response.success ? 'Success' : 'Failed');
      
      res.json({
        ...response,
        timestamp: new Date().toISOString()
      });
    } else {
      // Return formatted text response (legacy)
      const response = await chat.chat(message);
      console.log(`📤 Response: ${response.substring(0, 100)}...`);

      res.json({ 
        success: true, 
        response,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'NotebookLM Chat Server',
    timestamp: new Date().toISOString()
  });
});

// Serve HTML chat interface
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'chat.html'));
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 NotebookLM Chat Server');
  console.log('=' .repeat(60));
  console.log(`📡 Server running at: http://localhost:${PORT}`);
  console.log(`💬 Chat interface: http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  console.log('=' .repeat(60));
  console.log('\n✨ Ready to chat! Open your browser and start chatting.\n');
});

export default app;
