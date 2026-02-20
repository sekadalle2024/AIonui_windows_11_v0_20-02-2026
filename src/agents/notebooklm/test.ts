import { notebooklmAgent } from './notebooklmAgent';

/**
 * Test script for NotebookLM Agent
 */
async function testAgent() {
  console.log('🧪 Testing NotebookLM Agent...\n');

  try {
    // Test 1: List notebooks
    console.log('📚 Test 1: List notebooks');
    const listResult = await notebooklmAgent.processRequest('List my notebooks');
    console.log(listResult);
    console.log('\n---\n');

    // Test 2: Check auth
    console.log('🔐 Test 2: Check authentication');
    const authResult = await notebooklmAgent.processRequest('Check auth');
    console.log(authResult);
    console.log('\n---\n');

    // Test 3: Help message
    console.log('❓ Test 3: Help message');
    const helpResult = await notebooklmAgent.processRequest('help');
    console.log(helpResult);
    console.log('\n---\n');

    console.log('✅ All tests completed!');
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run tests
testAgent();
