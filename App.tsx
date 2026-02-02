import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, RefreshCw } from 'lucide-react';
import ChatBubble from './components/ChatBubble';
import { Message } from './types';
import { sendMessageToGemini, resetChat } from './services/gemini';

// Hardcoded initial greeting to match the prompt exactly and instantly
const INITIAL_GREETING = `Hey Pratik! 🚀 Ready to level up your studies? Pick an option below! 🌟

**A. Create new study plan** 📝
---

**B. Continue / update my plan** 🔄
---

**C. Quick knowledge quiz** 🎓
---

**D. Motivation & study tips** 💡
---


**Reply with just the letter (A, B, C or D)**`;

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize Chat
  useEffect(() => {
    // Add the initial message on mount
    const initialMessage: Message = {
      id: 'init-1',
      role: 'model',
      content: INITIAL_GREETING,
      timestamp: new Date()
    };
    setMessages([initialMessage]);
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userText,
      timestamp: new Date()
    };

    // Optimistic update
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Pass the *entire* history including the new user message to the service helper
      // The helper creates the Gemini instance if needed using this history
      const responseText = await sendMessageToGemini(userText, messages);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Failed to send message", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const handleReset = () => {
    if (window.confirm("Start over? This will clear the current chat.")) {
      resetChat();
      const initialMessage: Message = {
        id: Date.now().toString(),
        role: 'model',
        content: INITIAL_GREETING,
        timestamp: new Date()
      };
      setMessages([initialMessage]);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">StudyBuddy AI</h1>
            <p className="text-xs text-gray-500 font-medium">Your Personal Exam Crusher 🚀</p>
          </div>
        </div>
        <button 
          onClick={handleReset}
          className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
          title="Restart Conversation"
        >
          <RefreshCw size={20} />
        </button>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide">
        <div className="max-w-3xl mx-auto flex flex-col">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          
          {isLoading && (
            <div className="flex justify-start mb-6 w-full">
              <div className="flex items-center gap-2 bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm ml-12">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t border-gray-200 p-4">
        <div className="max-w-3xl mx-auto relative">
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type A, B, C or your reply here..."
              className="w-full pl-6 pr-14 py-4 bg-gray-100 border-0 rounded-full text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-inner"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className={`absolute right-2 p-2 rounded-full transition-all ${
                input.trim() && !isLoading 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md transform hover:scale-105' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-center text-xs text-gray-400 mt-2">
            AI can make mistakes. Double check important info.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;