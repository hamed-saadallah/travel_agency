import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Loader2, Bot, User, Wrench, Plus, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { chatApi, conversationApi } from '../services/api';
import type { Message, Conversation } from '../types';

interface LocalMessage extends Omit<Message, 'id' | 'createdAt' | 'conversationId'> {
  id?: string;
  createdAt?: string;
  conversationId?: string;
  isLoading?: boolean;
}

function ChatPage() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(conversationId || null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load conversation if ID is provided
  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId);
    } else {
      setMessages([]);
      setConversation(null);
      setCurrentConversationId(null);
    }
  }, [conversationId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversation = async (id: string) => {
    try {
      const conv = await conversationApi.getById(id);
      setConversation(conv);
      setCurrentConversationId(id);
      setMessages(conv.messages.map(m => ({
        ...m,
        role: m.role as LocalMessage['role']
      })));
    } catch (error) {
      console.error('Error loading conversation:', error);
      navigate('/chat');
    }
  };

  const startNewConversation = async () => {
    setMessages([]);
    setConversation(null);
    setCurrentConversationId(null);
    navigate('/chat');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message to UI
    const userMsg: LocalMessage = {
      role: 'user',
      content: userMessage,
    };
    setMessages(prev => [...prev, userMsg]);

    // Add loading message
    const loadingMsg: LocalMessage = {
      role: 'assistant',
      content: '',
      isLoading: true,
    };
    setMessages(prev => [...prev, loadingMsg]);

    setIsLoading(true);

    try {
      let convId = currentConversationId;

      // Start new conversation if needed
      if (!convId) {
        const { conversationId: newId } = await chatApi.startConversation();
        convId = newId;
        setCurrentConversationId(newId);
        navigate(`/chat/${newId}`, { replace: true });
      }

      // Send message
      const response = await chatApi.sendMessage(convId, userMessage);

      // Replace loading message with response
      setMessages(prev => {
        const newMessages = prev.filter(m => !m.isLoading);
        return [...newMessages, {
          role: 'assistant' as const,
          content: response.response,
          agentName: response.agentName,
          agentId: response.agentId,
          toolCalls: response.toolCalls,
        }];
      });

      // Update conversation title if it was just created
      if (!conversation && convId) {
        const updatedConv = await conversationApi.getById(convId);
        setConversation(updatedConv);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => {
        const newMessages = prev.filter(m => !m.isLoading);
        return [...newMessages, {
          role: 'assistant' as const,
          content: 'Sorry, I encountered an error processing your request. Please try again.',
        }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const suggestedPrompts = [
    "Find flights from New York to Paris next month",
    "Recommend hotels in Tokyo for a family vacation",
    "What are the best attractions in Rome?",
    "Plan a week-long trip to Bali on a budget",
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {conversation?.title || 'New Conversation'}
          </h2>
          <p className="text-sm text-gray-500">
            Chat with your AI travel assistant
          </p>
        </div>
        <button
          onClick={startNewConversation}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Chat</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto">
            <div className="p-4 bg-primary-100 rounded-2xl mb-6">
              <Sparkles className="w-12 h-12 text-primary-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              How can I help you today?
            </h3>
            <p className="text-gray-500 text-center mb-8">
              I'm your AI travel assistant. Ask me about flights, hotels, destinations, or let me help plan your perfect trip!
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {suggestedPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => setInput(prompt)}
                  className="p-4 text-left text-sm text-gray-700 bg-white border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-4 message-enter ${
                  message.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                {/* Avatar */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                  message.role === 'user' 
                    ? 'bg-primary-500' 
                    : 'bg-gradient-to-br from-accent-400 to-primary-500'
                }`}>
                  {message.role === 'user' ? (
                    <User className="w-5 h-5 text-white" />
                  ) : (
                    <Bot className="w-5 h-5 text-white" />
                  )}
                </div>

                {/* Message content */}
                <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
                  {message.agentName && message.role === 'assistant' && (
                    <span className="text-xs text-gray-500 mb-1 block">
                      {message.agentName}
                    </span>
                  )}
                  
                  <div className={`inline-block p-4 rounded-2xl ${
                    message.role === 'user'
                      ? 'bg-primary-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-800'
                  }`}>
                    {message.isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                          <span className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                          <span className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                        </div>
                      </div>
                    ) : (
                      <div className="prose prose-sm max-w-none">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>

                  {/* Tool calls */}
                  {message.toolCalls && message.toolCalls.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {message.toolCalls.map((tool, toolIndex) => (
                        <div
                          key={toolIndex}
                          className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-lg inline-block"
                        >
                          <Wrench className="w-3 h-3" />
                          <span>Used: {tool.tool}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white px-4 py-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about travel..."
                rows={1}
                disabled={isLoading}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                style={{ minHeight: '48px', maxHeight: '200px' }}
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="flex items-center justify-center w-12 h-12 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">
            Press Enter to send, Shift+Enter for new line
          </p>
        </form>
      </div>
    </div>
  );
}

export default ChatPage;
