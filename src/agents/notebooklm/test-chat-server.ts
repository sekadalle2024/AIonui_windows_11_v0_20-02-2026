/**
 * Test the chat server with a complex query
 */
import SimpleNotebookLMChat from './simple-chat';

async function testComplexQuery() {
  console.log('🧪 Testing Chat Server with Complex Query\n');
  console.log('='.repeat(60));
  
  const chat = new SimpleNotebookLMChat();
  
  const testQuery = `Tache : envoie la requete suivante au notebook " Framework for Internal Audit and Cash Security Methodology " : " [Command] = programme de travail. [Processus] = controles des rapprochements bancaires ". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json`;
  
  console.log('💬 User Query:');
  console.log(testQuery);
  console.log('\n' + '-'.repeat(60) + '\n');
  
  console.log('🤔 Processing...\n');
  
  try {
    const response = await chat.chat(testQuery);
    
    console.log('🤖 Agent Response:');
    console.log(response);
    console.log('\n' + '='.repeat(60));
    console.log('✅ Test completed!\n');
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    console.log('\n' + '='.repeat(60));
    console.log('❌ Test failed!\n');
  }
}

// Run test
testComplexQuery();
