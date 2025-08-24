import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, DollarSign, TrendingUp, BarChart3 } from 'lucide-react';
import { saveChatMessage, getChatHistory } from '../lib/api';
import { ChatMessage } from '../types';
import { PythonApiData, PredictionResponse } from '../types';

interface ChatBotProps {
  marketData: PythonApiData | null;
  predictions: PredictionResponse | null;
}

const ChatBot: React.FC<ChatBotProps> = ({ marketData, predictions }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChatHistory();
    // Add welcome message
    if (messages.length === 0) {
      setMessages([{
        id: 'welcome',
        user_id: 'bot',
        message: 'Welcome to the Gold Price AI Assistant! I can help you analyze market trends, understand price movements, and discuss factors affecting gold prices. What would you like to know?',
        response: '',
        timestamp: new Date().toISOString()
      }]);
    }
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  const loadChatHistory = async () => {
    try {
      const history = await getChatHistory();
      setMessages(history);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const generateResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    // Price-related questions
    if (lowerMessage.includes('current price') || lowerMessage.includes('price now')) {
      return marketData && marketData.mcx_gold_price
        ? `The current gold price is ₹${marketData.mcx_gold_price.toLocaleString('en-IN')} per 10 grams. This represents the MCX gold price in Indian Rupees.`
        : 'I don\'t have current price data available right now. Please check back later.';
    }
    
    // Prediction questions
    if (lowerMessage.includes('predict') || lowerMessage.includes('forecast') || lowerMessage.includes('future')) {
      if (predictions && predictions.predictions && predictions.predictions.prices) {
        const weekPrediction = predictions.predictions.prices['1 week'] || 0;
        const monthPrediction = predictions.predictions.prices['1 month'] || 0;
        return `Based on our AI analysis, gold prices are expected to reach ₹${weekPrediction.toLocaleString('en-IN')} in one week and ₹${monthPrediction.toLocaleString('en-IN')} in one month. These predictions are based on current market trends and historical patterns.`;
      }
      return 'I don\'t have prediction data available right now. Please try again later.';
    }
    
    // Market factors
    if (lowerMessage.includes('factors') || lowerMessage.includes('affect') || lowerMessage.includes('influence')) {
      return `Several key factors influence gold prices:

1. **USD/INR Exchange Rate**: Currently at ₹${marketData?.usd_inr?.toFixed(2) || 'N/A'} - affects import costs
2. **Stock Market Performance**: Nifty 50 at ${marketData?.nifty50?.toLocaleString() || 'N/A'} - inverse relationship
3. **News Sentiment**: Currently ${marketData?.news_sentiment ? (marketData.news_sentiment * 100).toFixed(1) : 'N/A'}% - market mood indicator
4. **Inflation and Interest Rates**: Higher inflation typically drives gold demand
5. **Geopolitical Events**: Uncertainty increases safe-haven demand`;
    }
    
    // USD/INR questions
    if (lowerMessage.includes('usd') || lowerMessage.includes('dollar') || lowerMessage.includes('exchange')) {
      return marketData && marketData.usd_inr
        ? `The current USD/INR exchange rate is ₹${marketData.usd_inr.toFixed(2)}. A weaker rupee makes gold more expensive for Indian buyers as gold is priced in US dollars internationally.`
        : 'I don\'t have current USD/INR exchange rate data available.';
    }
    
    // Nifty 50 questions
    if (lowerMessage.includes('nifty') || lowerMessage.includes('stock') || lowerMessage.includes('market')) {
      return marketData && marketData.nifty50
        ? `The Nifty 50 is currently at ${marketData.nifty50.toLocaleString()}. There's typically an inverse relationship between stock markets and gold - when stocks fall, investors often move to gold as a safe haven.`
        : 'I don\'t have current Nifty 50 data available.';
    }
    
    // Investment advice
    if (lowerMessage.includes('buy') || lowerMessage.includes('sell') || lowerMessage.includes('invest')) {
      return `I can't provide specific investment advice, but I can share market analysis:

**Current Market Conditions:**
- Gold price: ₹${marketData?.mcx_gold_price?.toLocaleString('en-IN') || 'N/A'} per 10g
- Market sentiment: ${marketData?.news_sentiment !== undefined ? (marketData.news_sentiment >= 0 ? 'Positive' : 'Negative') : 'N/A'}

**General Considerations:**
- Gold is often used as a hedge against inflation
- Consider your risk tolerance and investment horizon
- Diversification is key to any investment strategy
- Consult with a financial advisor for personalized advice`;
    }
    
    // News and sentiment
    if (lowerMessage.includes('news') || lowerMessage.includes('sentiment')) {
      return marketData && marketData.news_sentiment !== undefined
        ? `Current market sentiment is ${marketData.news_sentiment >= 0 ? 'positive' : 'negative'} at ${(marketData.news_sentiment * 100).toFixed(1)}%. This is based on analysis of recent news and market reports affecting gold prices.`
        : 'I don\'t have current news sentiment data available.';
    }
    
    // Greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return 'Hello! I\'m your Gold Price AI Assistant. I can help you with market analysis, price predictions, and understanding factors that affect gold prices. What would you like to know?';
    }
    
    // Default response
    return `I can help you with gold price analysis, market trends, and investment factors. Try asking me about:

• Current gold prices
• Price predictions and forecasts
• Market factors affecting gold prices
• USD/INR exchange rates
• Nifty 50 and stock market correlation
• News sentiment analysis

What specific aspect of gold trading would you like to explore?`;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    // Add user message
    const newUserMessage: ChatMessage = {
      id: Date.now().toString(),
      user_id: 'user',
      message: userMessage,
      response: '',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMessage]);

    // Simulate typing delay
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

      // Save to database
      try {
        await saveChatMessage(userMessage, response);
      } catch (error) {
        console.error('Error saving chat message:', error);
      }
    }, 1000);
  };

  const quickActions = [
    { label: 'Current Price', icon: DollarSign, message: 'What is the current gold price?' },
    { label: 'Predictions', icon: TrendingUp, message: 'What are the price predictions?' },
    { label: 'Market Factors', icon: BarChart3, message: 'What factors affect gold prices?' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-lg border border-slate-700 flex flex-col h-96">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="bg-yellow-500/20 p-2 rounded-full">
              <Bot className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold">Gold Price AI Assistant</h3>
              <p className="text-sm text-gray-400">Real-time market analysis and insights</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.user_id === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.user_id === 'user'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-slate-700 text-gray-200'
                }`}
              >
                <div className="flex items-start space-x-2">
                  {message.user_id === 'bot' && (
                    <Bot className="w-4 h-4 mt-1 text-yellow-400 flex-shrink-0" />
                  )}
                  {message.user_id === 'user' && (
                    <User className="w-4 h-4 mt-1 text-white flex-shrink-0" />
                  )}
                  <div className="text-sm whitespace-pre-wrap">
                    {message.message}
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-slate-700 text-gray-200 px-4 py-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Bot className="w-4 h-4 text-yellow-400" />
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

        <div className="p-4 border-t border-slate-700">
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask about gold prices, predictions, or market factors..."
              className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isTyping}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <h4 className="text-white font-medium mb-3">Quick Actions</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => setInputMessage(action.message)}
              className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-gray-300 px-3 py-2 rounded-lg transition-colors text-sm"
            >
              <action.icon className="w-4 h-4" />
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatBot;