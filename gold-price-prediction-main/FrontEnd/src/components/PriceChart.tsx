import React from 'react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart } from 'recharts';
import { PythonApiData } from '../types';
import { generateCandlestickData } from '../lib/api';
import { useGoldPrice } from '../context/GoldPriceContext';

interface PriceChartProps {
  data: PythonApiData | null;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      price: number;
      period: string;
    };
  }>;
  label?: string;
}

const PriceChart: React.FC<PriceChartProps> = ({ data }) => {
  // Move the hook call before any early returns
  const { currentPrice: contextPrice } = useGoldPrice();

  if (!data) return null;

  // Get current price from context or data
  const currentPrice = contextPrice || data.mcx_gold_price;
  
  // Generate candlestick data for historical prices
  const candlestickData = generateCandlestickData(data.historical_prices, currentPrice);
  
  // Transform data for line chart
  const lineData = candlestickData.map(item => ({
    period: item.period,
    price: item.close
  }));

  const CustomTooltip = ({ active = false, payload = [], label = '' }: TooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-tooltip bg-gray-800 p-3 rounded-md shadow-lg border border-gray-700">
          <p className="text-amber-500 font-medium">{`${label}`}</p>
          <p className="text-white">
            <span className="text-gray-400">Price:</span> ₹{Math.round(data.price).toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      {/* Monthly Historical Data */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Historical Gold Prices</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="period" 
                stroke="#9CA3AF"
                tick={{ fill: '#9CA3AF' }}
                tickFormatter={(value) => {
                  return value;
                }}
              />
              <YAxis 
                stroke="#9CA3AF"
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                tick={{ fill: '#9CA3AF' }}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#F59E0B" 
                fillOpacity={1} 
                fill="url(#colorPrice)" 
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default PriceChart;