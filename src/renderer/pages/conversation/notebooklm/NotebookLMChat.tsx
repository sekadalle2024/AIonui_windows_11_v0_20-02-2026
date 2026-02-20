/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useConversationMessages } from '@/renderer/messages/hooks';
import MessageList from '@/renderer/components/message-list';
import NotebookLMSendBox from './NotebookLMSendBox';

const NotebookLMChat: React.FC<{
  conversation_id: string;
}> = ({ conversation_id }) => {
  const messages = useConversationMessages(conversation_id);

  const messageList = useMemo(() => {
    return messages.map((msg) => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      createTime: msg.createTime,
    }));
  }, [messages]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MessageList messages={messageList} />
      <NotebookLMSendBox conversation_id={conversation_id} />
    </div>
  );
};

export default NotebookLMChat;
