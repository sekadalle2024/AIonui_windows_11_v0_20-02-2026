import SimpleNotebookLMChat from './simple-chat';

/**
 * Test script for Simple NotebookLM Chat Agent
 */
async function testChat() {
  console.log('🧪 Testing NotebookLM Chat Agent\n');
  console.log('=' .repeat(60));

  const agent = new SimpleNotebookLMChat();

  const testMessages = [
    'help',
    'list my notebooks',
    'create notebook "Simple Chat Test"',
  ];

  for (const message of testMessages) {
    console.log(`\n💬 User: ${message}`);
    console.log('-'.repeat(60));
    
    try {
      const response = await agent.chat(message);
      console.log(`🤖 Agent:\n${response}`);
    } catch (error: any) {
      console.error(`❌ Error: ${error.message}`);
    }
    
    // Wait a bit between messages
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ Test completed!');
  console.log('\nTo start interactive chat, run:');
  console.log('  npx ts-node src/agents/notebooklm/simple-chat.ts');
}

// Run tests
testChat();
