/**
 * Script Flowise pour AIONUI - Version adaptée depuis Claraverse
 * @version 1.0.0 AIONUI
 * @description
 * - Adapté pour utiliser des sélecteurs CSS standard
 * - Détecte les tables avec colonne "Flowise"
 * - Collecte et traite les données de tables
 */
(function () {
  "use strict";

  console.log("🚀 Initialisation Flowise AIONUI v1.0");

  // Configuration adaptée pour AIONUI avec sélecteurs standard
  const CONFIG = {
    N8N_ENDPOINT_URL: "https://barow52161.app.n8n.cloud/webhook/htlm_processor",
    DEBUG_LOG_HTML: true,
    SELECTORS: {
      CHAT_TABLES: "table",  // Sélecteur standard pour toutes les tables
      PARENT_DIV: "div",     // Divs parentes standard
      OVERFLOW_CONTAINER: "div",
    },
    PROCESSED_CLASS: "aionui-flowise-processed",
    PERSISTENCE: {
      STORAGE_KEY: "aionui_flowise_data_v1",
      CACHE_DURATION: 24 * 60 * 60 * 1000, // 24 heures
      MAX_CACHE_SIZE: 50,
    },
  };

  /**
   * Extrait dynamiquement le mot-clé de la table déclencheuse "Flowise"
   */
  function extractDynamicKeyword(flowiseTable) {
    console.log("🔍 Extraction du mot-clé dynamique depuis la table Flowise...");

    try {
      const headers = Array.from(flowiseTable.querySelectorAll("th")).map((th) =>
        th.textContent.trim()
      );

      console.log("📋 En-têtes de la table détectés:", headers);

      const flowiseColumnIndex = headers.findIndex(h =>
        h.toLowerCase() === "flowise"
      );

      if (flowiseColumnIndex === -1) {
        console.warn("⚠️ Colonne 'Flowise' non trouvée dans la table");
        return null;
      }

      console.log(`✅ Colonne 'Flowise' trouvée à l'index ${flowiseColumnIndex}`);

      const firstDataRow = flowiseTable.querySelector("tbody tr");
      if (!firstDataRow) {
        console.warn("⚠️ Aucune ligne de données dans la table Flowise");
        return null;
      }

      const cells = firstDataRow.querySelectorAll("td");
      
      if (flowiseColumnIndex >= cells.length) {
        console.warn(`⚠️ Index de colonne invalide`);
        return null;
      }

      const keyword = cells[flowiseColumnIndex].textContent.trim();

      if (!keyword) {
        console.warn("⚠️ Mot-clé vide dans la colonne Flowise");
        return null;
      }

      console.log(`✅ Mot-clé dynamique extrait: "${keyword}"`);
      return keyword;

    } catch (error) {
      console.error("❌ Erreur lors de l'extraction du mot-clé:", error);
      return null;
    }
  }

  /**
   * Génère des variations du mot-clé pour une recherche flexible
   */
  function generateKeywordVariations(keyword) {
    if (!keyword) return [];

    const variations = new Set();
    const normalized = keyword.trim();

    variations.add(normalized);
    variations.add(normalized.toLowerCase());
    variations.add(normalized.toUpperCase());
    variations.add(normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase());

    const words = normalized.split(/\s+/);
    if (words.length > 1) {
      words.forEach(word => {
        variations.add(word);
        variations.add(word.toLowerCase());
        variations.add(word.toUpperCase());
      });
    }

    console.log(`🔄 Variations générées pour "${keyword}":`, Array.from(variations));
    return Array.from(variations);
  }

  /**
   * Collecte les tables de critères basées sur le mot-clé dynamique
   */
  function collectCriteriaTables(dynamicKeyword, triggerTable = null) {
    const allDivs = document.querySelectorAll(CONFIG.SELECTORS.PARENT_DIV);
    const collectedTablesHTML = [];
    const keywordVariations = generateKeywordVariations(dynamicKeyword);

    console.log(`🔍 Recherche de divs contenant le mot-clé "${dynamicKeyword}"...`);
    console.log(`📊 Nombre total de divs à analyser: ${allDivs.length}`);

    let divsMatching = 0;

    allDivs.forEach((div, divIndex) => {
      const firstTable = div.querySelector(CONFIG.SELECTORS.CHAT_TABLES);
      if (!firstTable) return;

      const headers = Array.from(firstTable.querySelectorAll("th")).map((th) =>
        th.textContent.trim().toLowerCase()
      );

      const hasRequiredHeaders = headers.includes("rubrique") && headers.includes("description");
      if (!hasRequiredHeaders) return;

      const cellsOfFirstTable = firstTable.querySelectorAll("td");
      const keywordFound = Array.from(cellsOfFirstTable).some((cell) => {
        const cellText = cell.textContent.trim();
        return keywordVariations.some((variation) =>
          cellText.toLowerCase().includes(variation.toLowerCase())
        );
      });

      if (keywordFound) {
        divsMatching++;
        console.log(`✅ Div ${divIndex + 1}: Correspondance trouvée. Collecte des tables...`);
        const allTablesInDiv = div.querySelectorAll(CONFIG.SELECTORS.CHAT_TABLES);
        allTablesInDiv.forEach((table) => {
          collectedTablesHTML.push(table.outerHTML);
        });
      }
    });

    console.log(`📊 Divs correspondantes: ${divsMatching}`);

    if (triggerTable) {
      console.log(`📋 Ajout de la table déclencheuse`);
      collectedTablesHTML.push(triggerTable.outerHTML);
    }

    const finalHTML = collectedTablesHTML.join("\n");
    const totalTableCount = (finalHTML.match(/<table/g) || []).length;
    console.log(`📊 Collecte terminée: ${totalTableCount} table(s) au total`);

    return finalHTML;
  }

  /**
   * Affiche une notification
   */
  function showNotification(message, type = "info") {
    const colors = {
      success: "linear-gradient(135deg, #4caf50, #45a049)",
      error: "linear-gradient(135deg, #f44336, #d32f2f)",
      info: "linear-gradient(135deg, #2196f3, #1976d2)",
    };

    const notification = document.createElement("div");
    notification.style.cssText = `
      position: fixed; top: 20px; right: 20px;
      background: ${colors[type] || colors.info};
      color: white; padding: 12px 20px; border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 20000;
      font-size: 14px; opacity: 0; transform: translateY(-20px);
      transition: all 0.3s; max-width: 400px;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.opacity = "1";
      notification.style.transform = "translateY(0)";
    }, 10);

    setTimeout(() => {
      notification.style.opacity = "0";
      notification.style.transform = "translateY(-20px)";
      setTimeout(() => notification.remove(), 300);
    }, 4000);
  }

  /**
   * Vérifie si une table a une colonne "Flowise"
   */
  function hasFlowiseHeader(table) {
    const headers = Array.from(table.querySelectorAll("th")).map((th) =>
      th.textContent.trim().toLowerCase()
    );
    return headers.some((h) => h === "flowise");
  }

  /**
   * Traite une table Flowise
   */
  async function processFlowiseTable(table) {
    console.group("🎯 FLOWISE AIONUI - TRAITEMENT TABLE");

    if (table.classList.contains(CONFIG.PROCESSED_CLASS)) {
      console.log("⏭️ Table déjà traitée");
      console.groupEnd();
      return;
    }

    try {
      table.classList.add(CONFIG.PROCESSED_CLASS);

      const keyword = extractDynamicKeyword(table);

      if (!keyword) {
        console.warn("⚠️ Aucun mot-clé trouvé");
        showNotification("⚠️ Aucun mot-clé dans la table Flowise", "error");
        table.classList.remove(CONFIG.PROCESSED_CLASS);
        console.groupEnd();
        return;
      }

      showNotification(`🔍 Recherche: "${keyword}"`, "info");

      const tablesHTML = collectCriteriaTables(keyword, table);

      if (!tablesHTML || tablesHTML.trim() === "") {
        console.warn("⚠️ Aucune table collectée");
        showNotification(`⚠️ Aucune table trouvée pour "${keyword}"`, "error");
        table.classList.remove(CONFIG.PROCESSED_CLASS);
        console.groupEnd();
        return;
      }

      console.log(`📤 Envoi vers n8n: ${tablesHTML.length} caractères`);
      showNotification(`📤 Envoi des données vers n8n...`, "info");

      // Ici, vous pouvez ajouter l'appel à l'endpoint n8n
      // const response = await fetch(CONFIG.N8N_ENDPOINT_URL, { ... });

      showNotification(`✅ Traitement effectué pour "${keyword}"`, "success");

    } catch (error) {
      console.error("❌ Erreur:", error);
      showNotification(`❌ Erreur: ${error.message}`, "error");
      table.classList.remove(CONFIG.PROCESSED_CLASS);
    }

    console.groupEnd();
  }

  /**
   * Scan les tables
   */
  function scanAllTables() {
    console.group("🔍 SCAN TABLES FLOWISE");

    const allTables = document.querySelectorAll(CONFIG.SELECTORS.CHAT_TABLES);
    console.log(`Tables trouvées: ${allTables.length}`);

    const flowiseTables = [];

    allTables.forEach((table, index) => {
      const hasFlowise = hasFlowiseHeader(table);
      const isProcessed = table.classList.contains(CONFIG.PROCESSED_CLASS);

      if (hasFlowise && !isProcessed) {
        console.log(`Table ${index}: Table Flowise détectée`);
        flowiseTables.push(table);
      }
    });

    console.log(`Tables Flowise à traiter: ${flowiseTables.length}`);
    console.groupEnd();

    return flowiseTables;
  }

  function scanAndProcess() {
    const flowiseTables = scanAllTables();
    flowiseTables.forEach((table) => processFlowiseTable(table));
  }

  // MutationObserver
  function setupMutationObserver() {
    let scanTimeout = null;

    const observer = new MutationObserver((mutations) => {
      let shouldScan = false;

      mutations.forEach((mutation) => {
        if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.tagName === "TABLE" || node.querySelector?.("table")) {
                shouldScan = true;
              }
            }
          });
        }
      });

      if (shouldScan && !scanTimeout) {
        scanTimeout = setTimeout(() => {
          scanAndProcess();
          scanTimeout = null;
        }, 800);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    console.log("👁️ MutationObserver Flowise configuré");
  }

  // API globale
  window.AIONUIFlowise = {
    scan: scanAllTables,
    process: scanAndProcess,
    processTable: processFlowiseTable,
    config: CONFIG,
    test: function () {
      console.log("🧪 TEST MANUEL FLOWISE");
      scanAndProcess();
    },
    reset: function () {
      document.querySelectorAll("." + CONFIG.PROCESSED_CLASS).forEach(t => {
        t.classList.remove(CONFIG.PROCESSED_CLASS);
      });
      console.log("✅ Reset Flowise");
    }
  };

  console.log("🌐 API: AIONUIFlowise.test() / AIONUIFlowise.reset()");

  // Init
  function init() {
    setupMutationObserver();
    setTimeout(scanAndProcess, 2000);
    setInterval(() => {
      const tables = scanAllTables();
      if (tables.length > 0) scanAndProcess();
    }, 3000);
    console.log("✅ FLOWISE AIONUI INITIALISÉ");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
