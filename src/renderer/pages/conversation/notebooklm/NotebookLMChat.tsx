/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import MessageList from '@renderer/messages/MessageList';
import { MessageListProvider } from '@renderer/messages/hooks';
import HOC from '@renderer/utils/HOC';
import FlexFullContainer from '@renderer/components/FlexFullContainer';
import NotebookLMSendBox from './NotebookLMSendBox';

const NotebookLMChat: React.FC<{
  conversation_id: string;
}> = ({ conversation_id }) => {
  return (
    <div className='flex-1 flex flex-col px-20px'>
      <FlexFullContainer>
        <MessageList className='flex-1'></MessageList>
      </FlexFullContainer>
      <NotebookLMSendBox conversation_id={conversation_id} />
    </div>
  );
};

export default HOC(MessageListProvider)(NotebookLMChat);
