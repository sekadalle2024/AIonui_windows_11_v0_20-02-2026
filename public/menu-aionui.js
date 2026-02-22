// Menu contextuel pour les tables AIONUI
// Adapté depuis Claraverse avec sélecteurs CSS standard
// Version AIONUI 1.0

(function () {
  "use strict";

  console.log("🚀 Initialisation du menu contextuel AIONUI v1.0");

  // Configuration adaptée pour AIONUI avec sélecteurs CSS standard
  const CONFIG = {
    SELECTORS: {
      // Sélecteurs de table standard pour AIONUI
      CHAT_TABLES: "table",  // Toutes les tables
      PARENT_DIV: "div",     // Divs parentes standard
      OVERFLOW_CONTAINER: "div",
    },
    PROCESSED_CLASS: "aionui-menu-processed",
  };

  class ContextualMenuManager {
    constructor() {
      this.menuElement = null;
      this.isMenuVisible = false;
      this.targetTable = null;
      this.activeCellPosition = { row: -1, col: -1 };
      this.activeCell = null;
      this.initialized = false;
      this.hoverTimeout = null;
      this.hideTimeout = null;
      this.isHoveringTable = false;
      this.isHoveringMenu = false;
      this.expandedSections = new Set();
      this.tableCache = new WeakMap();
      this.eventListeners = [];
      this.config = {
        hoverDelay: 300,
        hideDelay: 500,
        maxFileSize: 10 * 1024 * 1024,
        supportedFormats: [".xlsx", ".xls", ".csv"],
      };
    }

    init() {
      if (this.initialized) return;
      console.log("🎯 Initialisation du menu contextuel AIONUI");
      this.createMenuElement();
      this.attachEventListeners();
      this.observeNewTables();
      this.processExistingTables();
      this.initialized = true;
      console.log("✅ Menu contextuel AIONUI initialisé avec succès");
    }

    // Vérifie si une table est dans le chat (adapté pour AIONUI)
    isTableInChat(table) {
      if (!table || !table.parentElement) return false;
      
      // Pour AIONUI, on accepte toutes les tables visibles dans le document
      // sauf celles dans des menus ou éléments cachés
      const isVisible = table.offsetParent !== null;
      const isInMenu = table.closest("#contextual-table-menu-advanced");
      
      return isVisible && !isInMenu;
    }

    getMenuSections() {
      return [
        {
          id: "edition", title: "Édition des cellules", icon: "✏️",
          items: [
            { text: "Activer édition", action: () => this.enableCellEditing(), shortcut: "Ctrl+E" },
            { text: "Désactiver édition", action: () => this.disableCellEditing() }
          ]
        },
        {
          id: "lignes", title: "Lignes", icon: "📋",
          items: [
            { text: "Insérer ligne", action: () => this.insertRowBelow(), shortcut: "Ctrl+Shift+↓" },
            { text: "Dupliquer ligne", action: () => this.duplicateSelectedRow(), shortcut: "Ctrl+D" },
            { text: "Supprimer ligne", action: () => this.deleteSelectedRow() },
            { text: "Effacer contenu toutes lignes", action: () => this.clearAllRowsContent() }
          ]
        },
        {
          id: "colonnes", title: "Colonnes", icon: "📊",
          items: [
            { text: "Insérer colonne", action: () => this.insertColumnRight(), shortcut: "Ctrl+Shift+→" },
            { text: "Dupliquer colonne", action: () => this.duplicateSelectedColumn() },
            { text: "Vider cellules colonne", action: () => this.clearColumnContent() },
            { text: "Supprimer colonne", action: () => this.deleteSelectedColumn() }
          ]
        },
        {
          id: "tables", title: "Tables", icon: "🗃️",
          items: [
            { text: "📋 Copier table", action: () => this.copyTableToMemory(), shortcut: "Ctrl+C" },
            { text: "📄 Coller table", action: () => this.pasteTableFromMemory(), shortcut: "Ctrl+Shift+P" },
            { text: "Supprimer la table", action: () => this.deleteTable() }
          ]
        }
      ];
    }

    createMenuElement() {
      this.menuElement = document.createElement("div");
      this.menuElement.id = "contextual-table-menu-advanced";
      this.menuElement.className = "contextual-menu-accordion";
      this.menuElement.style.cssText = `
        position: fixed;
        background: #ffffff;
        border: 1px solid #380101;
        border-radius: 16px;
        box-shadow: 0 20px 60px rgba(56, 1, 1, 0.3), 0 0 40px rgba(56, 1, 1, 0.1);
        padding: 0;
        z-index: 15000;
        display: none;
        min-width: 280px;
        max-width: 320px;
        font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
        font-size: 14px;
        opacity: 0;
        transform: translateY(-10px) scale(0.95);
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        overflow: hidden;
      `;

      const header = document.createElement("div");
      header.className = "menu-header";
      header.style.cssText = `
        background: #380101;
        padding: 14px 18px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #2A0101;
        border-radius: 15px 15px 0 0;
      `;
      header.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 16px;">▶</span>
          <span style="color: white; font-weight: 600; font-size: 15px;">Menu Table AIONUI</span>
        </div>
        <button class="menu-close-btn" style="background: none; border: none; color: white; font-size: 20px; cursor: pointer; padding: 0; line-height: 1; opacity: 0.8;">×</button>
      `;
      this.menuElement.appendChild(header);

      const sectionsContainer = document.createElement("div");
      sectionsContainer.className = "menu-sections-container";
      sectionsContainer.style.cssText = `max-height: 450px; overflow-y: auto; padding: 8px 0; background: #ffffff;`;

      this.getMenuSections().forEach(section => {
        sectionsContainer.appendChild(this.createAccordionSection(section));
      });

      this.menuElement.appendChild(sectionsContainer);
      this.setupMenuEventHandlers();
      document.body.appendChild(this.menuElement);
    }

    createAccordionSection(section) {
      const wrapper = document.createElement("div");
      wrapper.className = "accordion-section";
      wrapper.dataset.sectionId = section.id;

      const header = document.createElement("div");
      header.className = "accordion-header";
      header.style.cssText = `display: flex; justify-content: space-between; align-items: center; padding: 12px 18px; cursor: pointer; transition: all 0.2s ease; border-left: 3px solid transparent; margin: 2px 8px; border-radius: 8px;`;
      header.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 16px; opacity: 0.9;">${section.icon}</span>
          <span style="color: #555; font-weight: 500; font-size: 14px;">${section.title}</span>
        </div>
        <span class="accordion-arrow" style="color: #380101; font-size: 12px; transition: transform 0.3s ease;">›</span>
      `;

      header.addEventListener("mouseenter", () => {
        if (!this.expandedSections.has(section.id)) {
          header.style.background = "rgba(56, 1, 1, 0.08)";
          header.style.borderLeftColor = "rgba(56, 1, 1, 0.5)";
        }
      });
      header.addEventListener("mouseleave", () => {
        if (!this.expandedSections.has(section.id)) {
          header.style.background = "transparent";
          header.style.borderLeftColor = "transparent";
        }
      });

      const content = document.createElement("div");
      content.className = "accordion-content";
      content.style.cssText = `max-height: 0; overflow: hidden; transition: max-height 0.3s ease-out; background: rgba(56, 1, 1, 0.05); margin: 0 8px; border-radius: 0 0 8px 8px;`;

      section.items.forEach(item => content.appendChild(this.createMenuItem(item)));

      header.addEventListener("click", (e) => {
        e.stopPropagation();
        this.toggleSection(section.id, header, content);
      });

      wrapper.appendChild(header);
      wrapper.appendChild(content);
      return wrapper;
    }

    createMenuItem(item) {
      const menuItem = document.createElement("div");
      menuItem.className = "accordion-item";
      menuItem.style.cssText = `display: flex; justify-content: space-between; align-items: center; padding: 10px 18px 10px 44px; cursor: pointer; transition: all 0.2s ease; color: #666; font-size: 13px;`;
      menuItem.innerHTML = `<span>${item.text}</span>${item.shortcut ? `<span style="font-size: 11px; color: #888; background: rgba(56, 1, 1, 0.1); padding: 2px 6px; border-radius: 4px;">${item.shortcut}</span>` : ''}`;

      menuItem.addEventListener("mouseenter", () => { menuItem.style.background = "rgba(56, 1, 1, 0.15)"; menuItem.style.color = "#1A0000"; });
      menuItem.addEventListener("mouseleave", () => { menuItem.style.background = "transparent"; menuItem.style.color = "#666"; });
      menuItem.addEventListener("click", (e) => {
        e.stopPropagation();
        if (item.action) { try { item.action(); } catch (err) { this.showAlert(`❌ Erreur: ${err.message}`); } }
        this.hideMenu();
      });
      return menuItem;
    }

    toggleSection(sectionId, header, content) {
      const arrow = header.querySelector(".accordion-arrow");
      if (this.expandedSections.has(sectionId)) {
        this.expandedSections.delete(sectionId);
        content.style.maxHeight = "0";
        arrow.style.transform = "rotate(0deg)";
        header.style.background = "transparent";
        header.style.borderLeftColor = "transparent";
      } else {
        this.expandedSections.add(sectionId);
        content.style.maxHeight = content.scrollHeight + "px";
        arrow.style.transform = "rotate(90deg)";
        header.style.background = "rgba(56, 1, 1, 0.15)";
        header.style.borderLeftColor = "#380101";
      }
    }

    setupMenuEventHandlers() {
      const closeBtn = this.menuElement.querySelector(".menu-close-btn");
      if (closeBtn) {
        closeBtn.addEventListener("click", (e) => { e.stopPropagation(); this.hideMenu(); });
      }
      this.addEventListenerWithCleanup(this.menuElement, "mouseenter", () => { this.isHoveringMenu = true; this.clearHideTimeout(); });
      this.addEventListenerWithCleanup(this.menuElement, "mouseleave", () => { this.isHoveringMenu = false; this.scheduleHideMenu(); });
    }

    addEventListenerWithCleanup(element, event, handler) {
      element.addEventListener(event, handler);
      this.eventListeners.push({ element, event, handler });
    }

    attachEventListeners() {
      this.addEventListenerWithCleanup(document, "contextmenu", (e) => {
        const table = e.target.closest("table");
        if (table && this.isTableInChat(table)) {
          e.preventDefault();
          this.clearHoverTimeout();
          this.showMenu(e.pageX, e.pageY, table);
        }
      });
      this.addEventListenerWithCleanup(document, "click", (e) => {
        const cell = e.target.closest("td, th");
        const table = e.target.closest("table");
        if (cell && table && this.isTableInChat(table)) this.handleCellClick(e, cell, table);
        else if (this.isMenuVisible && !this.menuElement.contains(e.target)) this.hideMenu();
      });
      this.addEventListenerWithCleanup(document, "keydown", (e) => {
        if (e.key === "Escape" && this.isMenuVisible) this.hideMenu();
      });
    }

    handleCellClick(e, cell, table) {
      if (this.activeCell) this.activeCell.classList.remove("contextual-active-cell");
      this.activeCell = cell;
      this.targetTable = table;
      cell.classList.add("contextual-active-cell");
      this.injectActiveStyles();
      this.calculateCellPosition(cell, table);
    }

    injectActiveStyles() {
      if (!document.getElementById("contextual-cell-styles-advanced")) {
        const style = document.createElement("style");
        style.id = "contextual-cell-styles-advanced";
        style.textContent = `.contextual-active-cell { background: linear-gradient(135deg, #e3f2fd, #f0f8ff) !important; outline: 2px solid #2196f3 !important; outline-offset: -2px !important; }`;
        document.head.appendChild(style);
      }
    }

    calculateCellPosition(cell, table) {
      const row = cell.parentNode;
      const rows = Array.from(table.querySelectorAll("tr"));
      const cells = Array.from(row.querySelectorAll("td, th"));
      this.activeCellPosition = { row: rows.indexOf(row), col: cells.indexOf(cell) };
    }

    showMenu(x, y, table) {
      this.targetTable = table;
      this.menuElement.style.display = "block";
      this.menuElement.style.left = `${x}px`;
      this.menuElement.style.top = `${y}px`;
      
      setTimeout(() => {
        this.menuElement.style.opacity = "1";
        this.menuElement.style.transform = "translateY(0) scale(1)";
      }, 10);
      
      this.isMenuVisible = true;
    }

    hideMenu() {
      this.menuElement.style.opacity = "0";
      this.menuElement.style.transform = "translateY(-10px) scale(0.95)";
      
      setTimeout(() => {
        this.menuElement.style.display = "none";
      }, 300);
      
      this.isMenuVisible = false;
    }

    clearHoverTimeout() {
      if (this.hoverTimeout) {
        clearTimeout(this.hoverTimeout);
        this.hoverTimeout = null;
      }
    }

    clearHideTimeout() {
      if (this.hideTimeout) {
        clearTimeout(this.hideTimeout);
        this.hideTimeout = null;
      }
    }

    scheduleHideMenu() {
      this.clearHideTimeout();
      this.hideTimeout = setTimeout(() => {
        if (!this.isHoveringMenu && !this.isHoveringTable) {
          this.hideMenu();
        }
      }, this.config.hideDelay);
    }

    showAlert(message) {
      alert(message);
    }

    showQuickNotification(message) {
      const notification = document.createElement("div");
      notification.style.cssText = `
        position: fixed; top: 20px; right: 20px;
        background: linear-gradient(135deg, #4caf50, #45a049);
        color: white; padding: 12px 20px; border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 20000;
        font-size: 14px; opacity: 0; transform: translateY(-20px);
        transition: all 0.3s;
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
      }, 3000);
    }

    validateActiveCell() {
      if (!this.targetTable || this.activeCellPosition.row === -1) {
        this.showAlert("⚠️ Aucune cellule sélectionnée. Cliquez d'abord sur une cellule.");
        return false;
      }
      return true;
    }

    // === ACTIONS LIGNES ===
    insertRowBelow() {
      if (!this.validateActiveCell()) return;
      const rows = this.targetTable.querySelectorAll("tr");
      const targetRow = rows[this.activeCellPosition.row];
      if (!targetRow) return;
      const numCols = targetRow.querySelectorAll("td, th").length;
      const newRow = document.createElement("tr");
      for (let i = 0; i < numCols; i++) {
        const td = document.createElement("td");
        td.style.cssText = "border: 1px solid #d1d5db; padding: 8px 12px; background: #fafafa;";
        newRow.appendChild(td);
      }
      targetRow.parentNode.insertBefore(newRow, targetRow.nextSibling);
      this.showQuickNotification("✅ Ligne ajoutée");
    }

    deleteSelectedRow() {
      if (!this.validateActiveCell()) return;
      const rows = this.targetTable.querySelectorAll("tr");
      if (rows.length <= 1) { this.showAlert("⚠️ La table doit avoir au moins une ligne."); return; }
      if (confirm("Supprimer cette ligne ?")) {
        rows[this.activeCellPosition.row].remove();
        this.activeCell = null;
        this.activeCellPosition = { row: -1, col: -1 };
        this.showQuickNotification("✅ Ligne supprimée");
      }
    }

    duplicateSelectedRow() {
      if (!this.validateActiveCell()) return;
      const rows = this.targetTable.querySelectorAll("tr");
      const targetRow = rows[this.activeCellPosition.row];
      if (!targetRow) return;
      const clonedRow = targetRow.cloneNode(true);
      targetRow.parentNode.insertBefore(clonedRow, targetRow.nextSibling);
      this.showQuickNotification("✅ Ligne dupliquée");
    }

    clearAllRowsContent() {
      if (!this.targetTable) { this.showAlert("⚠️ Aucune table sélectionnée."); return; }
      if (confirm("Effacer le contenu de toutes les lignes (hors en-têtes) ?")) {
        const tbody = this.targetTable.querySelector("tbody");
        const rows = tbody ? tbody.querySelectorAll("tr") : this.targetTable.querySelectorAll("tr:not(:first-child)");
        rows.forEach(row => {
          row.querySelectorAll("td").forEach(cell => { cell.textContent = ""; });
        });
        this.showQuickNotification("✅ Contenu des lignes effacé");
      }
    }

    // === ACTIONS COLONNES ===
    insertColumnRight() {
      if (!this.validateActiveCell()) return;
      const colIdx = this.activeCellPosition.col;
      const rows = this.targetTable.querySelectorAll("tr");
      
      rows.forEach(row => {
        const cells = Array.from(row.querySelectorAll("td, th"));
        if (colIdx < cells.length) {
          const newCell = document.createElement(row.querySelector("th") ? "th" : "td");
          newCell.style.cssText = "border: 1px solid #d1d5db; padding: 8px 12px;";
          cells[colIdx].parentNode.insertBefore(newCell, cells[colIdx].nextSibling);
        }
      });
      
      this.showQuickNotification("✅ Colonne ajoutée");
    }

    duplicateSelectedColumn() {
      if (!this.validateActiveCell()) return;
      const colIdx = this.activeCellPosition.col;
      const rows = this.targetTable.querySelectorAll("tr");
      
      rows.forEach(row => {
        const cells = Array.from(row.querySelectorAll("td, th"));
        if (colIdx < cells.length) {
          const clonedCell = cells[colIdx].cloneNode(true);
          cells[colIdx].parentNode.insertBefore(clonedCell, cells[colIdx].nextSibling);
        }
      });
      
      this.showQuickNotification("✅ Colonne dupliquée");
    }

    clearColumnContent() {
      if (!this.validateActiveCell()) return;
      const colIdx = this.activeCellPosition.col;
      const tbody = this.targetTable.querySelector("tbody");
      const rows = tbody ? tbody.querySelectorAll("tr") : this.targetTable.querySelectorAll("tr:not(:first-child)");
      
      rows.forEach(row => {
        const cells = Array.from(row.querySelectorAll("td"));
        if (colIdx < cells.length) {
          cells[colIdx].textContent = "";
        }
      });
      
      this.showQuickNotification("✅ Colonne vidée");
    }

    deleteSelectedColumn() {
      if (!this.validateActiveCell()) return;
      if (confirm("Supprimer cette colonne ?")) {
        const colIdx = this.activeCellPosition.col;
        const rows = this.targetTable.querySelectorAll("tr");
        
        rows.forEach(row => {
          const cells = Array.from(row.querySelectorAll("td, th"));
          if (colIdx < cells.length) {
            cells[colIdx].remove();
          }
        });
        
        this.showQuickNotification("✅ Colonne supprimée");
      }
    }

    // === ACTIONS TABLES ===
    copyTableToMemory() {
      if (!this.targetTable) { this.showAlert("⚠️ Aucune table sélectionnée."); return; }
      
      try {
        const tableHTML = this.targetTable.outerHTML;
        localStorage.setItem("aionui_copied_table", tableHTML);
        this.showQuickNotification("✅ Table copiée en mémoire");
      } catch (error) {
        this.showAlert(`❌ Erreur lors de la copie: ${error.message}`);
      }
    }

    pasteTableFromMemory() {
      try {
        const tableHTML = localStorage.getItem("aionui_copied_table");
        
        if (!tableHTML) {
          this.showAlert("⚠️ Aucune table en mémoire");
          return;
        }
        
        if (!this.targetTable) {
          this.showAlert("⚠️ Aucune table cible sélectionnée");
          return;
        }
        
        const parentDiv = this.targetTable.parentElement;
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = tableHTML;
        const newTable = tempDiv.querySelector("table");
        
        if (newTable && parentDiv) {
          parentDiv.insertBefore(newTable, this.targetTable.nextSibling);
          this.showQuickNotification("✅ Table collée");
        }
      } catch (error) {
        this.showAlert(`❌ Erreur lors du collage: ${error.message}`);
      }
    }

    deleteTable() {
      if (!this.targetTable) { this.showAlert("⚠️ Aucune table sélectionnée."); return; }
      
      if (confirm("Supprimer cette table ?")) {
        this.targetTable.remove();
        this.targetTable = null;
        this.activeCell = null;
        this.showQuickNotification("✅ Table supprimée");
      }
    }

    // === ÉDITION ===
    enableCellEditing() {
      if (!this.targetTable) { this.showAlert("⚠️ Aucune table sélectionnée."); return; }
      this.targetTable.querySelectorAll("tbody td").forEach(cell => {
        cell.contentEditable = true;
        cell.style.cursor = "text";
      });
      this.showQuickNotification("✏️ Édition activée");
    }

    disableCellEditing() {
      if (!this.targetTable) { this.showAlert("⚠️ Aucune table sélectionnée."); return; }
      this.targetTable.querySelectorAll("td[contenteditable='true']").forEach(cell => {
        cell.contentEditable = false;
        cell.style.cursor = "default";
      });
      this.showQuickNotification("🔒 Édition désactivée");
    }

    observeNewTables() {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.tagName === "TABLE" && this.isTableInChat(node)) {
                console.log("📊 Nouvelle table détectée");
              }
              if (node.querySelectorAll) {
                node.querySelectorAll("table").forEach(t => {
                  if (this.isTableInChat(t)) console.log("📊 Sous-table détectée");
                });
              }
            }
          });
        });
      });

      observer.observe(document.body, { childList: true, subtree: true });
    }

    processExistingTables() {
      let count = 0;
      document.querySelectorAll("table").forEach(t => {
        if (this.isTableInChat(t)) count++;
      });
      console.log(`📊 ${count} table(s) prêtes pour le menu contextuel`);
    }
  }

  // Initialisation
  const menuManager = new ContextualMenuManager();
  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => menuManager.init());
  } else {
    menuManager.init();
  }

  // API globale
  window.AIONUITableMenu = menuManager;

})();
