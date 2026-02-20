/**
 * Test fuzzy search with various title variations
 */
import SimpleNotebookLMChat from './simple-chat';

async function testFuzzySearch() {
  console.log('🧪 Testing Fuzzy Search\n');
  console.log('='.repeat(60));
  
  const chat = new SimpleNotebookLMChat();
  
  const testCases = [
    {
      name: 'Espaces supplémentaires',
      query: 'query notebook " Framework for I nternal Audit and Cash Security Methodology " "test"',
      expectedMatch: true,
    },
    {
      name: 'Titre partiel',
      query: 'query notebook "Framework Internal Audit" "test"',
      expectedMatch: true,
    },
    {
      name: 'Mots clés principaux',
      query: 'query notebook "Audit Cash Security" "test"',
      expectedMatch: true,
    },
    {
      name: 'Ordre différent',
      query: 'query notebook "Internal Audit Framework" "test"',
      expectedMatch: true,
    },
    {
      name: 'Casse différente',
      query: 'query notebook "FRAMEWORK FOR INTERNAL AUDIT" "test"',
      expectedMatch: true,
    },
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const testCase of testCases) {
    console.log(`\n📝 Test: ${testCase.name}`);
    console.log(`   Query: ${testCase.query}`);
    console.log('   Processing...');
    
    try {
      const response = await chat.chat(testCase.query);
      
      const foundMatch = response.includes('Found notebook:') && response.includes('Match score:');
      const matchScore = response.match(/Match score: (\d+)%/);
      
      if (foundMatch && testCase.expectedMatch) {
        console.log(`   ✅ PASS - Found match with score: ${matchScore ? matchScore[1] : 'N/A'}%`);
        passed++;
      } else if (!foundMatch && !testCase.expectedMatch) {
        console.log(`   ✅ PASS - Correctly did not find match`);
        passed++;
      } else {
        console.log(`   ❌ FAIL - Expected match: ${testCase.expectedMatch}, Got: ${foundMatch}`);
        failed++;
      }
    } catch (error: any) {
      console.log(`   ❌ ERROR: ${error.message}`);
      failed++;
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
  
  if (failed === 0) {
    console.log('✅ All tests passed!\n');
  } else {
    console.log('❌ Some tests failed!\n');
  }
}

// Run tests
testFuzzySearch();
