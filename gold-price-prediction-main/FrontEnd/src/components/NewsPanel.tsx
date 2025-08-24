import React from 'react';
import { ExternalLink, TrendingUp, TrendingDown, Calendar, Zap } from 'lucide-react';

interface NewsPanelProps {
  sentiment: number;
}

const NewsPanel: React.FC<NewsPanelProps> = ({ sentiment }) => {
  // Mock news data - in production, this would come from your API
  const newsItems = [
    {
      id: 1,
      title: "Gold prices surge as inflation concerns mount",
      description: "Rising inflation expectations drive investors toward safe-haven assets, pushing gold prices higher in early trading.",
      impact: 0.7,
      sentiment: 0.6,
      publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      source: "Economic Times",
      url: "#"
    },
    {
      id: 2,
      title: "Federal Reserve signals potential rate cuts",
      description: "Fed officials hint at possible interest rate adjustments, which could impact gold demand significantly.",
      impact: 0.8,
      sentiment: 0.3,
      publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      source: "Reuters",
      url: "#"
    },
    {
      id: 3,
      title: "Rupee weakens against dollar amid global uncertainty",
      description: "The Indian rupee's decline against the US dollar is expected to make gold more expensive for domestic buyers.",
      impact: 0.6,
      sentiment: -0.2,
      publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      source: "Mint",
      url: "#"
    },
    {
      id: 4,
      title: "Central banks continue gold accumulation",
      description: "Major central banks worldwide are increasing their gold reserves, providing strong support for prices.",
      impact: 0.9,
      sentiment: 0.8,
      publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      source: "Bloomberg",
      url: "#"
    },
    {
      id: 5,
      title: "Geopolitical tensions boost safe-haven demand",
      description: "Rising geopolitical concerns are driving investors to seek refuge in precious metals, particularly gold.",
      impact: 0.7,
      sentiment: 0.5,
      publishedAt: new Date(Date.now() - 10 * 60 * 60 * 1000),
      source: "Financial Express",
      url: "#"
    }
  ];

  const getImpactColor = (impact: number) => {
    if (impact >= 0.8) return 'text-red-400';
    if (impact >= 0.6) return 'text-orange-400';
    if (impact >= 0.4) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getImpactLabel = (impact: number) => {
    if (impact >= 0.8) return 'High';
    if (impact >= 0.6) return 'Medium';
    if (impact >= 0.4) return 'Low';
    return 'Minimal';
  };

  const getSentimentIcon = (sentiment: number) => {
    return sentiment >= 0 ? TrendingUp : TrendingDown;
  };

  const getSentimentColor = (sentiment: number) => {
    return sentiment >= 0 ? 'text-green-400' : 'text-red-400';
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else {
      const diffInHours = Math.floor(diffInMinutes / 60);
      return `${diffInHours}h ago`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Market News & Analysis</h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">Overall Sentiment:</span>
            <div className={`flex items-center space-x-1 ${getSentimentColor(sentiment)}`}>
              {React.createElement(getSentimentIcon(sentiment), { className: 'w-4 h-4' })}
              <span className="font-medium">
                {sentiment >= 0 ? 'Positive' : 'Negative'} ({(sentiment * 100).toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {newsItems.map((item) => (
            <div key={item.id} className="bg-slate-700 rounded-lg p-4 border border-slate-600 hover:bg-slate-600 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="text-white font-medium hover:text-yellow-400 cursor-pointer">
                      {item.title}
                    </h4>
                    <ExternalLink className="w-4 h-4 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-300 mb-2">{item.description}</p>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatTimeAgo(item.publishedAt)}</span>
                    </div>
                    <span>•</span>
                    <span>{item.source}</span>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-2 ml-4">
                  <div className="flex items-center space-x-2">
                    <Zap className={`w-4 h-4 ${getImpactColor(item.impact)}`} />
                    <span className={`text-xs font-medium ${getImpactColor(item.impact)}`}>
                      {getImpactLabel(item.impact)} Impact
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    {React.createElement(getSentimentIcon(item.sentiment), { 
                      className: `w-3 h-3 ${getSentimentColor(item.sentiment)}` 
                    })}
                    <span className={`text-xs ${getSentimentColor(item.sentiment)}`}>
                      {(item.sentiment * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">News Impact Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-slate-700 rounded-lg p-4">
              <h4 className="text-white font-medium mb-2">Positive Factors</h4>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Inflation concerns driving safe-haven demand</li>
                <li>• Central bank gold accumulation</li>
                <li>• Geopolitical uncertainty</li>
                <li>• Potential Fed rate cuts</li>
              </ul>
            </div>
            
            <div className="bg-slate-700 rounded-lg p-4">
              <h4 className="text-white font-medium mb-2">Risk Factors</h4>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Strong dollar pressure</li>
                <li>• Rising interest rates</li>
                <li>• Economic recovery optimism</li>
                <li>• Profit-taking activities</li>
              </ul>
            </div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4">
            <h4 className="text-white font-medium mb-3">Sentiment Breakdown</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Bullish News</span>
                <span className="text-green-400 font-medium">65%</span>
              </div>
              <div className="w-full bg-slate-600 rounded-full h-2">
                <div className="bg-green-400 h-2 rounded-full" style={{ width: '65%' }}></div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Bearish News</span>
                <span className="text-red-400 font-medium">35%</span>
              </div>
              <div className="w-full bg-slate-600 rounded-full h-2">
                <div className="bg-red-400 h-2 rounded-full" style={{ width: '35%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsPanel;