import React from 'react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Legend } from 'recharts';
import { PythonApiData, PredictionResponse } from '../types';

import { useGoldPrice } from '../context/GoldPriceContext';

interface CandlestickChartProps {
  data: PythonApiData | null;
  predictions: PredictionResponse | null;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      price: number;
      isPrediction?: boolean;
    };
  }>;
  label?: string;
}

const CandlestickChart: React.FC<CandlestickChartProps> = ({ data, predictions }) => {
  // Move the hook call before any early returns
  const { currentPrice: contextPrice } = useGoldPrice();

  if (!data || !predictions || !predictions.predictions || !predictions.predictions.prices) return null;

  // Get price data from context or API data
  const currentPrice = contextPrice || data.mcx_gold_price;
  
  // Use only prediction prices from the API data
  const predictionPrices = predictions.predictions.prices;
  
  // Create simple line chart data directly from predictions
  const predictionLineData = [
    {
      period: 'Current',
      price: currentPrice,
      isPrediction: false
    },
    {
      period: '1 day',
      price: predictionPrices['1 day'] || currentPrice,
      isPrediction: true
    },
    {
      period: '1 week',
      price: predictionPrices['1 week'] || currentPrice,
      isPrediction: true
    },
    {
      period: '1 month',
      price: predictionPrices['1 month'] || currentPrice,
      isPrediction: true
    },
    {
      period: '1 year',
      price: predictionPrices['1 year'] || currentPrice,
      isPrediction: true
    }
  ];

  // Component has been converted to use line charts instead of candlesticks

  const CustomTooltip = ({ active = false, payload = [], label = '' }: TooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      // Use data directly from the payload
      const price = data.price;
      
      return (
        <div className="custom-tooltip bg-gray-800 p-3 rounded-md shadow-lg border border-gray-700">
          <p className="text-amber-500 font-medium">{`${label}`}</p>
          <p className="text-white">
            <span className="text-gray-400">Price:</span> ₹{Math.round(price).toLocaleString()}
          </p>
          {data.isPrediction && <p className="text-green-400 font-medium mt-1">Predicted Value</p>}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Historical Price Movement component removed as requested */}

      {/* Forecast Chart */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white">Price Forecast</h3>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-400">Price Forecast</span>
          </div>
        </div>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={predictionLineData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="period" 
                stroke="#9CA3AF"
                fontSize={12}
                tick={{ fill: '#9CA3AF' }}
              />
              <YAxis 
                stroke="#9CA3AF"
                fontSize={12}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                tick={{ fill: '#9CA3AF' }}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="top"
                height={36}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ paddingBottom: "10px" }}
              />
              <Line 
                type="monotone"
                dataKey="price" 
                stroke="#10B981"
                strokeWidth={3}
                dot={{ r: 5, fill: "#10B981", strokeWidth: 1, stroke: "#FFFFFF" }}
                activeDot={{ r: 7, fill: "#10B981", stroke: "#FFFFFF", strokeWidth: 2 }}
                name="Gold Price Forecast"
                isAnimationActive={true}
                animationDuration={1500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Price Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-amber-500 transition-colors">
          <div className="text-sm text-gray-400 mb-1">Current Price</div>
          <div className="text-xl font-bold text-white">
            ₹{Math.round(currentPrice).toLocaleString('en-IN')}
          </div>
        </div>
        
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-green-500 transition-colors">
          <div className="text-sm text-gray-400 mb-1">1 Week Forecast</div>
          <div className="text-xl font-bold text-green-400">
            ₹{Math.round(predictionPrices['1 week'] || 0).toLocaleString('en-IN')}
          </div>
        </div>
        
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-green-500 transition-colors">
          <div className="text-sm text-gray-400 mb-1">1 Month Forecast</div>
          <div className="text-xl font-bold text-green-400">
            ₹{Math.round(predictionPrices['1 month'] || 0).toLocaleString('en-IN')}
          </div>
        </div>
        
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-green-500 transition-colors">
          <div className="text-sm text-gray-400 mb-1">1 Year Forecast</div>
          <div className="text-xl font-bold text-green-400">
            ₹{Math.round(predictionPrices['1 year'] || 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandlestickChart;