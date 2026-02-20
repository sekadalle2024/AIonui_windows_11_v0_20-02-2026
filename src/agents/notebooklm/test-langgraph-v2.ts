/**
 * Test LangGraph Agent V2 with fuzzy search and structured responses
 */
import NotebookLMGeminiChatAgentV2 from './langgraph-gemini-chat-v2';

async function testLangGraphV2() {
  console.log('🧪 Testing LangGraph Agent V2\n');
  console.log('='.repeat(60));
  
  const agent = new NotebookLMGeminiChatAgentV2();
  
  // Test query with extra spaces (fuzzy search)
  const query = 'Tache : envoie la requete suivante au notebook " Framework for I nternal Audit and Cash Security Methodology " : " [Command] = programme de travail. [Processus] = controles des rapprochements bancaires ". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json';
  
  console.log('\n💬 Query:');
  console.log(query);
  console.log('\n' + '-'.repeat(60) + '\n');
  
  console.log('🤔 Processing with LangGraph...\n');
  
  try {
    // Test with structured response
    const response = await agent.chat(query, true);
    
    console.log('🤖 Response (Structured):');
    console.log(JSON.stringify(response, null, 2));
    console.log('\n' + '='.repeat(60));
    
    if (typeof response === 'object' && response.success) {
      console.log('\n✅ SUCCESS: LangGraph V2 is working!');
      console.log(`   - Notebook found: ${response.notebookTitle}`);
      console.log(`   - Match score: ${(response.matchScore! * 100).toFixed(0)}%`);
      console.log(`   - Data type: ${response.dataType}`);
      console.log(`   - Validation: ${response.validation?.isValid ? 'Valid' : 'Invalid'}`);
    } else {
      console.log('\n❌ FAILED: Response not structured correctly');
    }
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
  }
  
  console.log('\n');
}

// Run test
testLangGraphV2();
