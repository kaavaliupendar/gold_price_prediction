import React from 'react';
import { TrendingUp, TrendingDown, Calendar, Target } from 'lucide-react';
import { PredictionResponse } from '../types';
import { useGoldPrice } from '../context/GoldPriceContext';

interface ForecastPanelProps {
  predictions: PredictionResponse | null;
}

const ForecastPanel: React.FC<ForecastPanelProps> = ({ predictions }) => {
  // Move the hook call before any early returns
  const { currentPrice: contextPrice } = useGoldPrice();

  if (!predictions || !predictions.predictions || !predictions.predictions.prices || !predictions.predictions.dates) {
    return (
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">Price Forecast</h3>
        <p className="text-gray-400">No forecast data available.</p>
      </div>
    );
  }

  const formatPrice = (price: number | undefined) => {
    if (price === undefined || price === null || isNaN(price)) {
      return '₹0';
    }
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const getChangeInfo = (predicted: number | undefined, current: number | undefined) => {
    if (predicted === undefined || current === undefined || isNaN(predicted) || isNaN(current) || current === 0) {
      return {
        change: 0,
        changePercent: 0,
        isPositive: false
      };
    }
    const change = predicted - current;
    const changePercent = (change / current) * 100;
    return {
      change,
      changePercent,
      isPositive: change >= 0
    };
  };

  const timeframes = [
    { key: '1 day', label: '1 Day', icon: Calendar },
    { key: '1 week', label: '1 Week', icon: Calendar },
    { key: '1 month', label: '1 Month', icon: Calendar },
    { key: '1 year', label: '1 Year', icon: Calendar }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-6">Price Forecasts</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {timeframes.map((timeframe) => {
            const predicted = predictions.predictions.prices[timeframe.key];
            const targetDate = predictions.predictions.dates[timeframe.key];
            // Use context price if available, otherwise fall back to predictions
            const currentPriceValue = contextPrice || predictions.predictions.current_price;
            const changePercent = currentPriceValue && predicted
              ? ((predicted - currentPriceValue) / currentPriceValue) * 100
              : 0;
            const isPositive = changePercent >= 0;
            const changePercentDisplay = `${isPositive ? '↑' : '↓'} ${Math.abs(changePercent).toFixed(2)}%`;
            return (
              <div key={timeframe.key} className="bg-slate-700 rounded-lg p-4 border border-slate-600">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <timeframe.icon className="w-4 h-4 text-yellow-400" />
                    <span className="text-white font-medium">{timeframe.label}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {isPositive ? (
                      <TrendingUp className="w-4 h-4 text-green-400" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-400" />
                    )}
                    <span className={`text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>{changePercentDisplay}</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-2">
                  {formatPrice(predicted)}
                </div>
                <div className="text-xs text-gray-400 mb-2">{targetDate}</div>
                {/* Percentage gain/drop below price for all cards */}
                <div className={`mt-2 text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>{changePercentDisplay}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Long-term Outlook</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-5 h-5 text-blue-400" />
                <span className="text-white font-medium">5 Year Forecast</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {formatPrice(predictions.predictions.prices['5 years'])}
              </div>
              <div className="text-sm text-gray-400">
                Target: {predictions.predictions.dates['5 years'] ? new Date(predictions.predictions.dates['5 years']).getFullYear() : 'N/A'}
              </div>
              {/* Percentage gain/drop for 5 years */}
              {(() => {
                const predicted = predictions.predictions.prices['5 years'];
                const currentPriceValue = contextPrice || predictions.predictions.current_price;
                const changePercent = currentPriceValue && predicted
                  ? ((predicted - currentPriceValue) / currentPriceValue) * 100
                  : 0;
                const isPositive = changePercent >= 0;
                const changePercentDisplay = `${isPositive ? '↑' : '↓'} ${Math.abs(changePercent).toFixed(2)}%`;
                return (
                  <div className={`mt-2 text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>{changePercentDisplay}</div>
                );
              })()}
            </div>
            
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-5 h-5 text-purple-400" />
                <span className="text-white font-medium">10 Year Forecast</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {formatPrice(predictions.predictions.prices['10 years'])}
              </div>
              <div className="text-sm text-gray-400">
                Target: {predictions.predictions.dates['10 years'] ? new Date(predictions.predictions.dates['10 years']).getFullYear() : 'N/A'}
              </div>
              {/* Percentage gain/drop for 10 years */}
              {(() => {
                const predicted = predictions.predictions.prices['10 years'];
                const currentPriceValue = contextPrice || predictions.predictions.current_price;
                const changePercent = currentPriceValue && predicted
                  ? ((predicted - currentPriceValue) / currentPriceValue) * 100
                  : 0;
                const isPositive = changePercent >= 0;
                const changePercentDisplay = `${isPositive ? '↑' : '↓'} ${Math.abs(changePercent).toFixed(2)}%`;
                return (
                  <div className={`mt-2 text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>{changePercentDisplay}</div>
                );
              })()}
            </div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4">
            <h4 className="text-white font-medium mb-3">Key Factors</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>• Inflation trends and monetary policy</li>
              <li>• Global economic uncertainty</li>
              <li>• Currency exchange rate fluctuations</li>
              <li>• Market sentiment and investor behavior</li>
              <li>• Supply and demand dynamics</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForecastPanel;