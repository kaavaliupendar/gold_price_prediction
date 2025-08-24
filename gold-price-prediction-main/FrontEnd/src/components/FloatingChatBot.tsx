import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Minimize2, Maximize2 } from 'lucide-react';
import { saveChatMessage } from '../lib/api';
import { ChatMessage } from '../types';
import { PythonApiData, PredictionResponse } from '../types';

interface FloatingChatBotProps {
  marketData: PythonApiData | null;
  predictions: PredictionResponse | null;
}

const FloatingChatBot: React.FC<FloatingChatBotProps> = ({ marketData, predictions }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        user_id: 'bot',
        message: 'Hello! I\'m your AI assistant for gold price analysis. I can help you understand market trends, price movements, and investment factors. What would you like to know?',
        response: '',
        timestamp: new Date().toISOString()
      }]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  const generateResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('current price') || lowerMessage.includes('price now')) {
      return marketData 
        ? `The current gold price is ₹${marketData.mcx_gold_price.toLocaleString('en-IN')} per 10 grams. This represents the MCX gold price in Indian Rupees.`
        : 'I don\'t have current price data available right now. Please ensure the Python API is running.';
    }
    
    if (lowerMessage.includes('predict') || lowerMessage.includes('forecast')) {
      if (predictions) {
        const weekPrediction = predictions.predictions.prices['1 week'];
        const monthPrediction = predictions.predictions.prices['1 month'];
        return `Based on our AI analysis:\n• 1 Week: ₹${weekPrediction.toLocaleString('en-IN')}\n• 1 Month: ₹${monthPrediction.toLocaleString('en-IN')}\n\nThese predictions are based on LSTM models analyzing historical patterns and current market conditions.`;
      }
      return 'I don\'t have prediction data available. Please ensure the Python API is connected.';
    }
    
    if (lowerMessage.includes('factors') || lowerMessage.includes('affect')) {
      return `Key factors affecting gold prices:\n\n1. **USD/INR Rate**: ₹${marketData?.usd_inr.toFixed(2) || 'N/A'} - affects import costs\n2. **Nifty 50**: ${marketData?.nifty50.toLocaleString() || 'N/A'} - inverse relationship\n3. **News Sentiment**: ${marketData ? (marketData.news_sentiment * 100).toFixed(1) : 'N/A'}% - market mood\n4. **Inflation & Interest Rates**\n5. **Geopolitical Events**`;
    }
    
    if (lowerMessage.includes('buy') || lowerMessage.includes('sell') || lowerMessage.includes('invest')) {
      return `I can't provide specific investment advice, but here's current market analysis:\n\n**Current Conditions:**\n• Gold: ₹${marketData?.mcx_gold_price.toLocaleString('en-IN') || 'N/A'}\n• Sentiment: ${marketData ? (marketData.news_sentiment >= 0 ? 'Positive' : 'Negative') : 'N/A'}\n\n**Consider:**\n• Your risk tolerance\n• Investment timeline\n• Portfolio diversification\n• Consult a financial advisor`;
    }
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Hello! I\'m here to help with gold price analysis and market insights. Ask me about current prices, predictions, or market factors!';
    }
    
    return `I can help you with:\n\n• Current gold prices and trends\n• AI-powered price predictions\n• Market factors analysis\n• USD/INR and Nifty50 correlation\n• News sentiment impact\n\nWhat specific aspect would you like to explore?`;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    const newUserMessage: ChatMessage = {
      id: Date.now().toString(),
      user_id: 'user',
      message: userMessage,
      response: '',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMessage]);

    setTimeout(async () => {
      const response = generateResponse(userMessage);
      
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        user_id: 'bot',
        message: response,
        response: '',
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);

      try {
        await saveChatMessage(userMessage, response);
      } catch (error) {
        console.error('Error saving chat message:', error);
      }
    }, 1000);
  };

  return (
    <>
      {/* Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white p-4 rounded-full shadow-2xl hover:shadow-yellow-500/25 transition-all duration-300 z-50"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <MessageCircle className="w-6 h-6" />
            
            {/* Notification dot */}
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={`fixed bottom-6 right-6 bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl z-50 ${
              isMinimized ? 'w-80 h-16' : 'w-96 h-[500px]'
            }`}
            initial={{ scale: 0, opacity: 0, y: 100 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0, y: 100 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-2 rounded-full">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">AI Assistant</h3>
                  <p className="text-xs text-gray-400">Gold Price Expert</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 text-gray-400 hover:text-white transition-colors"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 h-80">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.user_id === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs px-3 py-2 rounded-2xl text-sm ${
                          message.user_id === 'user'
                            ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white'
                            : 'bg-slate-700 text-gray-200'
                        }`}
                      >
                        <div className="flex items-start space-x-2">
                          {message.user_id === 'bot' && (
                            <Bot className="w-3 h-3 mt-1 text-yellow-400 flex-shrink-0" />
                          )}
                          {message.user_id === 'user' && (
                            <User className="w-3 h-3 mt-1 text-white flex-shrink-0" />
                          )}
                          <div className="whitespace-pre-wrap text-xs leading-relaxed">
                            {message.message}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-slate-700 text-gray-200 px-3 py-2 rounded-2xl">
                        <div className="flex items-center space-x-2">
                          <Bot className="w-3 h-3 text-yellow-400" />
                          <div className="typing-indicator">
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-slate-700">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Ask about gold prices..."
                      className="flex-1 bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    <button
                      type="submit"
                      disabled={!inputMessage.trim() || isTyping}
                      className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white p-2 rounded-xl transition-colors disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingChatBot;