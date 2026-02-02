import React from 'react';
import { Message } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import { Bot, User } from 'lucide-react';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isModel = message.role === 'model';

  return (
    <div className={`flex w-full ${isModel ? 'justify-start' : 'justify-end'} mb-6`}>
      <div className={`flex max-w-[90%] md:max-w-[75%] ${isModel ? 'flex-row' : 'flex-row-reverse'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
          isModel ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-600'
        }`}>
          {isModel ? <Bot size={20} /> : <User size={20} />}
        </div>

        {/* Message Content */}
        <div className={`relative px-5 py-4 rounded-2xl shadow-sm text-left ${
          isModel 
            ? 'bg-white border border-gray-100 rounded-tl-none' 
            : 'bg-indigo-600 text-white rounded-tr-none'
        }`}>
          {isModel ? (
            <MarkdownRenderer content={message.content} />
          ) : (
            <p className="whitespace-pre-wrap text-white leading-relaxed">{message.content}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;