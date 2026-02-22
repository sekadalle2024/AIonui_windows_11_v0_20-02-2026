/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import { uuid } from '@/common/utils';
import SendBox from '@/renderer/components/sendbox';
import { useAddOrUpdateMessage } from '@/renderer/messages/hooks';
import { Message } from '@arco-design/web-react';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TMessage } from '@/common/chatLib';

const BACKEND_URL = 'http://localhost:3456/api/audit/execute';
const DEFAULT_MODEL = 'gemini-2.5-flash';

/**
 * Parse JSON response from LangGraph backend to markdown tables
 */
function parseJsonToTables(data: any): string {
  if (!data || !data['Etape mission - Programme']) {
    return '❌ Erreur: Format de données invalide';
  }

  const programme = data['Etape mission - Programme'];
  let markdown = '';

  // Table 1: Mission Header
  const table1Item = programme.find((item: any) => item['table 1']);
  if (table1Item && table1Item['table 1']) {
    const table1 = table1Item['table 1'];
    markdown += '| Etape de mission | Norme | Méthode | Reference |\n';
    markdown += '|---|---|---|---|\n';
    markdown += `| ${table1['Etape de mission'] || ''} | ${table1['Norme'] || ''} | ${table1['Méthode'] || ''} | ${table1['Reference'] || ''} |\n\n`;
  }

  // Table 2: Work Program
  const table2Item = programme.find((item: any) => item['table 2']);
  if (table2Item && table2Item['table 2'] && Array.isArray(table2Item['table 2'])) {
    const table2 = table2Item['table 2'];
    
    if (table2.length > 0) {
      const headers = Object.keys(table2[0]);
      
      // Header row
      markdown += '| ' + headers.join(' | ') + ' |\n';
      markdown += '|' + headers.map(() => '---').join('|') + '|\n';
      
      // Data rows
      table2.forEach((row: any) => {
        const values = headers.map(h => {
          const value = row[h];
          if (value === null || value === undefined) return '';
          // Escape pipes in values
          return String(value).replace(/\|/g, '\\|');
        });
        markdown += '| ' + values.join(' | ') + ' |\n';
      });
    }
  }

  return markdown.trim();
}

/**
 * Send audit request to LangGraph backend
 */
async function sendAuditRequest(userMessage: string, model: string = DEFAULT_MODEL): Promise<any> {
  const response = await fetch(BACKEND_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userMessage,
      model,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  
  if (!result.success || !result.data) {
    throw new Error(result.error || 'Échec de l\'exécution de l\'agent');
  }

  return result.data;
}

const AuditInterneSendBox: React.FC<{
  conversation_id: string;
}> = ({ conversation_id }) => {
  const { t } = useTranslation();
  const addOrUpdateMessage = useAddOrUpdateMessage();
  const [sending, setSending] = useState(false);

  const handleSend = useCallback(
    async (content: string) => {
      if (!content.trim() || sending) return;

      setSending(true);

      // Add user message
      const userMsgId = uuid();
      addOrUpdateMessage(
        {
          id: userMsgId,
          type: 'text',
          position: 'right',
          conversation_id,
          content: {
            content,
          },
          createdAt: Date.now(),
        } as TMessage,
        true
      );

      // Add assistant message placeholder
      const assistantMsgId = uuid();
      addOrUpdateMessage(
        {
          id: assistantMsgId,
          type: 'text',
          position: 'left',
          conversation_id,
          content: {
            content: '⏳ Exécution du workflow LangGraph...',
          },
          createdAt: Date.now(),
        } as TMessage,
        true
      );

      try {
        // Call backend
        const jsonData = await sendAuditRequest(content, DEFAULT_MODEL);
        
        // Parse JSON to markdown tables
        const markdown = parseJsonToTables(jsonData);
        
        // Update assistant message with tables
        addOrUpdateMessage({
          id: assistantMsgId,
          type: 'text',
          position: 'left',
          conversation_id,
          content: {
            content: markdown,
          },
          createdAt: Date.now(),
        } as TMessage);
      } catch (error) {
        // Update with error message
        const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
        addOrUpdateMessage({
          id: assistantMsgId,
          type: 'text',
          position: 'left',
          conversation_id,
          content: {
            content: `❌ Erreur: ${errorMessage}\n\nAssurez-vous que le serveur LangGraph est démarré sur http://localhost:3456`,
          },
          createdAt: Date.now(),
        } as TMessage);
        
        Message.error(t('Failed to execute audit agent'));
      } finally {
        setSending(false);
      }
    },
    [conversation_id, addOrUpdateMessage, sending, t]
  );

  return (
    <SendBox
      onSend={handleSend}
      disabled={sending}
      placeholder="Entrez votre requête d'audit (ex: [Command] = Programme de travail, [Processus] = inventaire de caisse, [Nb de lignes] = 20)"
    />
  );
};

export default AuditInterneSendBox;
