import SimpleNotebookLMChat from './simple-chat';

/**
 * Test complex query with notebook title
 */
async function testComplexQuery() {
  console.log('🧪 Testing Complex Query\n');
  console.log('=' .repeat(60));

  const chat = new SimpleNotebookLMChat();

  const testQuery = `Tache : envoie la requete suivante au notebook " Framework for Internal Audit and Cash Security Methodology " : " [Command] = programme de travail. [Processus] = controles des rapprochements bancaires ". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json`;

  console.log(`\n💬 User Query:`);
  console.log(testQuery);
  console.log('\n' + '-'.repeat(60));
  
  try {
    console.log('\n🤔 Processing...\n');
    const response = await chat.chat(testQuery);
    console.log(`🤖 Agent Response:`);
    console.log(response);
  } catch (error: any) {
    console.error(`\n❌ Error: ${error.message}`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ Test completed!');
}

// Run test
testComplexQuery();
