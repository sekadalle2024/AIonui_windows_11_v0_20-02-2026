const { AuditInterneAgent } = require('./auditInterneAgent');

/**
 * Script de test pour l'agent Audit Interne
 */
async function testAuditAgent() {
  const agent = new AuditInterneAgent();

  const userMessage = `[Command] = Programme de travail
[Processus] = inventaire de caisse
[Modele] : Point de controle, Risque, assertion, anomalie courantes, document
[Extension] = objectif de controle, document
[Directive] = Cibler uniquement les operations d'inventaire de caisse en priorite
[Nb de lignes] = 20`;

  console.log('📝 Message utilisateur:');
  console.log(userMessage);
  console.log('\n');

  try {
    const result = await agent.execute(userMessage);

    if (result) {
      console.log('\n📊 Résultat validé:');
      console.log(JSON.stringify(result, null, 2));
      
      // Sauvegarder dans un fichier
      const fs = require('fs');
      const path = require('path');
      const outputPath = path.join(__dirname, 'audit-result.json');
      fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');
      console.log(`\n💾 Résultat sauvegardé dans: ${outputPath}`);
    } else {
      console.log('\n❌ Aucun résultat validé obtenu');
    }
  } catch (error: any) {
    console.error('\n❌ Erreur:', error.message);
    console.error(error.stack);
  }
}

// Exécuter le test
if (require.main === module) {
  testAuditAgent().catch(console.error);
}

export default testAuditAgent;
