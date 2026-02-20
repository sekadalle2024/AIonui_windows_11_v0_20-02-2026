import { notebooklmAgent } from './notebooklmAgent';

/**
 * Demo script for NotebookLM Agent
 * Shows real-world usage examples
 */
async function demo() {
  console.log('🚀 NotebookLM Agent Demo\n');
  console.log('=' .repeat(60));

  try {
    // Demo 1: List existing notebooks
    console.log('\n📚 Demo 1: List all notebooks');
    console.log('-'.repeat(60));
    const notebooks = await notebooklmAgent.processRequest('List my notebooks');
    console.log(notebooks);

    // Demo 2: Create a new notebook
    console.log('\n📝 Demo 2: Create a new notebook');
    console.log('-'.repeat(60));
    const createResult = await notebooklmAgent.processRequest('Create notebook "AI Trends 2026 Demo"');
    console.log(createResult);

    // Extract notebook ID from result
    const notebookIdMatch = createResult.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
    const notebookId = notebookIdMatch ? notebookIdMatch[0] : null;

    if (notebookId) {
      console.log(`\n✅ Created notebook with ID: ${notebookId}`);

      // Demo 3: Check studio status
      console.log('\n📊 Demo 3: Check studio status');
      console.log('-'.repeat(60));
      const statusResult = await notebooklmAgent.processRequest(`Check status of notebook ${notebookId}`);
      console.log(statusResult);

      console.log('\n💡 Next steps you can try:');
      console.log(`   - Add sources: nlm source add ${notebookId} --url "https://example.com"`);
      console.log(`   - Generate podcast: "Generate podcast for notebook ${notebookId}"`);
      console.log(`   - Create report: "Generate report for notebook ${notebookId}"`);
    }

    // Demo 4: Show help
    console.log('\n❓ Demo 4: Available commands');
    console.log('-'.repeat(60));
    const helpResult = await notebooklmAgent.processRequest('help');
    console.log(helpResult);

    console.log('\n' + '='.repeat(60));
    console.log('✅ Demo completed successfully!');
    console.log('='.repeat(60));

  } catch (error: any) {
    console.error('\n❌ Demo failed:', error.message);
  }
}

// Run demo
demo();
