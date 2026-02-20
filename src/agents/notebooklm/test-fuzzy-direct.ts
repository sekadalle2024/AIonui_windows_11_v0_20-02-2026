/**
 * Test fuzzy search directly with the problematic query
 */
import SimpleNotebookLMChat from './simple-chat';

async function testFuzzyDirect() {
  console.log('🧪 Testing Fuzzy Search - Direct Test\n');
  console.log('='.repeat(60));
  
  const chat = new SimpleNotebookLMChat();
  
  // The exact query that's failing
  const query = 'Tache : envoie la requete suivante au notebook " Framework for I nternal Audit and Cash Security Methodology " : " [Command] = programme de travail. [Processus] = controles des rapprochements bancaires ". Tu recevras la reponse en json. Formule ta reponse finale sous forme de plusieurs tableaux selon le Json';
  
  console.log('\n💬 Query:');
  console.log(query);
  console.log('\n' + '-'.repeat(60) + '\n');
  
  console.log('🤔 Processing...\n');
  
  try {
    const response = await chat.chat(query);
    
    console.log('🤖 Response:');
    console.log(response);
    console.log('\n' + '='.repeat(60));
    
    if (response.includes('Found notebook')) {
      console.log('\n✅ SUCCESS: Fuzzy search is working!');
      console.log('   The notebook was found despite extra spaces.');
    } else if (response.includes('not found')) {
      console.log('\n❌ FAILED: Fuzzy search is NOT working!');
      console.log('   The notebook was not found.');
      console.log('\n🔍 Debug info:');
      console.log('   - Check if the code has been saved');
      console.log('   - Check if you are using the correct file');
    } else {
      console.log('\n⚠️  UNKNOWN: Unexpected response format');
    }
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
  }
  
  console.log('\n');
}

// Run test
testFuzzyDirect();
