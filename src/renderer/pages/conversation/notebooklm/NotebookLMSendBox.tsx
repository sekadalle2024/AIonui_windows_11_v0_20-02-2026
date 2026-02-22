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

const BACKEND_URL = 'http://localhost:3457/api/notebooklm/execute';
const DEFAULT_MODEL = 'gemini-2.5-flash';

/**
 * Parse NotebookLM response to structured markdown
 */
function parseNotebookLMResponse(data: any): string {
  if (!data) {
    return '❌ Erreur: Aucune donnée reçue';
  }

  // Error response
  if (data.type === 'error') {
    return `❌ ${data.message}`;
  }

  // Notebook list
  if (data.type === 'notebook_list') {
    if (!data.notebooks || data.notebooks.length === 0) {
      return '📚 Aucun notebook trouvé';
    }

    let markdown = '📚 **Vos Notebooks:**\n\n';
    data.notebooks.forEach((nb: any, index: number) => {
      markdown += `${index + 1}. **${nb.title}**\n`;
      markdown += `   - ID: \`${nb.id}\`\n`;
      if (nb.created) markdown += `   - Créé: ${new Date(nb.created).toLocaleDateString()}\n`;
      markdown += '\n';
    });
    return markdown.trim();
  }

  // Query response
  if (data.type === 'query_response') {
    let markdown = '';

    // Notebook info
    if (data.notebookTitle) {
      markdown += `📚 **Notebook:** ${data.notebookTitle}\n\n`;
    }

    // Answer
    if (data.answer) {
      markdown += `💬 **Réponse:**\n\n${data.answer}\n\n`;
    }

    // Sources
    if (data.sources && data.sources.length > 0) {
      markdown += '📖 **Sources:**\n\n';
      data.sources.forEach((source: any, index: number) => {
        markdown += `${index + 1}. **${source.title || 'Source'}**\n`;
        if (source.content) {
          markdown += `   ${source.content}\n`;
        }
        markdown += '\n';
      });
    }

    // Validation error (if any)
    if (data.validationError) {
      markdown += `\n⚠️ *Note: Validation error occurred: ${data.validationError}*\n`;
    }

    return markdown.trim();
  }

  // Unknown format - return as JSON
  return '```json\n' + JSON.stringify(data, null, 2) + '\n```';
}

/**
 * Send request to NotebookLM backend
 */
async function sendNotebookLMRequest(userMessage: string, model: string = DEFAULT_MODEL): Promise<any> {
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

  if (!result.success) {
    throw new Error(result.error || 'Échec de l\'exécution du workflow');
  }

  return result.data;
}

const NotebookLMSendBox: React.FC<{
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
            content: '⏳ Exécution du workflow NotebookLM (3 nodes)...',
          },
          createdAt: Date.now(),
        } as TMessage,
        true
      );

      try {
        // Call backend
        const jsonData = await sendNotebookLMRequest(content, DEFAULT_MODEL);

        // Parse response to markdown
        const markdown = parseNotebookLMResponse(jsonData);

        // Update assistant message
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
            content: `❌ Erreur: ${errorMessage}\n\nAssurez-vous que:\n1. Le serveur NotebookLM est démarré sur http://localhost:3457\n2. La CLI NotebookLM est installée et authentifiée`,
          },
          createdAt: Date.now(),
        } as TMessage);

        Message.error(t('Failed to execute NotebookLM workflow'));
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
      placeholder="Exemples: liste mes notebooks | envoie la requete au notebook Framework Audit : programme de travail"
    />
  );
};

export default NotebookLMSendBox;
