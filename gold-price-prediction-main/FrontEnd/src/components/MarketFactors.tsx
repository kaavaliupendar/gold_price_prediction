import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Activity } from 'lucide-react';
import { PythonApiData } from '../types';

interface MarketFactorsProps {
  data: PythonApiData | null;
}

const MarketFactors: React.FC<MarketFactorsProps> = ({ data }) => {
  if (!data) return null;
  
  // Fallback values for market factors
  const fallbackUsdInr = 86.04;
  const fallbackNifty = 25111.45;
  const fallbackSentiment = 0.05; // Slightly positive sentiment as fallback
  
  // Ensure news sentiment is never undefined, null, or zero
  const newsSentiment = data.news_sentiment !== undefined && data.news_sentiment !== null && data.news_sentiment !== 0
    ? data.news_sentiment 
    : fallbackSentiment;

  const factors = [
    {
      name: 'USD/INR Exchange Rate',
      current: data.usd_inr && data.usd_inr !== 0 ? data.usd_inr : fallbackUsdInr,
      icon: DollarSign,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
      description: 'Affects gold import costs',
      format: (val: number) => `₹${val.toFixed(2)}`
    },
    {
      name: 'Nifty 50 Index',
      current: data.nifty50 && data.nifty50 !== 0 ? data.nifty50 : fallbackNifty,
      icon: BarChart3,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
      description: 'Stock market performance indicator',
      format: (val: number) => val.toLocaleString()
    },
    {
      name: 'News Sentiment',
      current: newsSentiment,
      icon: Activity,
      color: newsSentiment >= 0 ? 'text-green-400' : 'text-red-400',
      bgColor: newsSentiment >= 0 ? 'bg-green-500/20' : 'bg-red-500/20',
      description: 'Market sentiment from news analysis',
      format: (val: number) => `${val >= 0 ? '+' : ''}${(val * 100).toFixed(1)}%`
    }
  ];

  const getSentimentDescription = (sentiment: number) => {
    if (sentiment > 0.2) return 'Very Positive';
    if (sentiment > 0.05) return 'Positive';
    if (sentiment > -0.05) return 'Neutral';
    if (sentiment > -0.2) return 'Negative';
    return 'Very Negative';
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-6">Market Factors</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {factors.map((factor, index) => (
            <div key={index} className="bg-slate-700 rounded-lg p-4 border border-slate-600">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${factor.bgColor}`}>
                  <factor.icon className={`w-5 h-5 ${factor.color}`} />
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${factor.color}`}>
                    {factor.format(factor.current)}
                  </div>
                </div>
              </div>
              
              <h4 className="text-white font-medium mb-1">{factor.name}</h4>
              <p className="text-sm text-gray-400">{factor.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Market Sentiment Analysis</h3>
        
        <div className="bg-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${newsSentiment >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                {newsSentiment >= 0 ? (
                  <TrendingUp className="w-6 h-6 text-green-400" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-red-400" />
                )}
              </div>
              <div>
                <div className="text-white font-medium">
                  {getSentimentDescription(newsSentiment)}
                </div>
                <div className="text-sm text-gray-400">
                  Current sentiment: {(newsSentiment * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
          
          <div className="w-full bg-slate-600 rounded-full h-2 mb-4">
            <div className={`h-2 rounded-full transition-all duration-300 ${
                (data.news_sentiment !== undefined && data.news_sentiment !== null ? data.news_sentiment : fallbackSentiment) >= 0 ? 'bg-green-400' : 'bg-red-400'
              }`}
              style={{ 
                width: `${Math.abs(data.news_sentiment !== undefined && data.news_sentiment !== null ? data.news_sentiment : fallbackSentiment) * 100}%`,
                marginLeft: (data.news_sentiment !== undefined && data.news_sentiment !== null ? data.news_sentiment : fallbackSentiment) < 0 ? 
                  `${(1 + (data.news_sentiment !== undefined && data.news_sentiment !== null ? data.news_sentiment : fallbackSentiment)) * 50}%` : '50%'
              }}
            />
          </div>
          
          <div className="text-sm text-gray-400">
            Sentiment analysis based on recent news and market reports affecting gold prices
          </div>
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Factor Impact Analysis</h3>
        
        <div className="space-y-4">
          <div className="bg-slate-700 rounded-lg p-4">
            <h4 className="text-white font-medium mb-2">USD/INR Impact</h4>
            <p className="text-sm text-gray-300 mb-2">
              Higher USD/INR rates increase gold import costs, potentially driving up domestic gold prices.
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-400">Current Rate:</span>
              <span className="text-blue-400 font-medium">₹{(data.usd_inr && data.usd_inr !== 0 ? data.usd_inr : fallbackUsdInr).toFixed(2)}</span>
            </div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4">
            <h4 className="text-white font-medium mb-2">Nifty 50 Correlation</h4>
            <p className="text-sm text-gray-300 mb-2">
              Inverse relationship: When stock markets fall, investors often move to gold as a safe haven.
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-400">Current Level:</span>
              <span className="text-green-400 font-medium">{(data.nifty50 && data.nifty50 !== 0 ? data.nifty50 : fallbackNifty).toLocaleString()}</span>
            </div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4">
            <h4 className="text-white font-medium mb-2">News Sentiment</h4>
            <p className="text-sm text-gray-300 mb-2">
              Positive sentiment suggests bullish market conditions, while negative sentiment indicates bearish trends.
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-400">Current Sentiment:</span>
              <span className={`font-medium ${(data.news_sentiment !== undefined && data.news_sentiment !== null ? data.news_sentiment : fallbackSentiment) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {getSentimentDescription(data.news_sentiment !== undefined && data.news_sentiment !== null ? data.news_sentiment : fallbackSentiment)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketFactors;