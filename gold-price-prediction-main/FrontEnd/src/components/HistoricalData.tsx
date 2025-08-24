import React, { useState, useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Calendar, DollarSign, BarChart3, Activity } from 'lucide-react';
import { historicalGoldPrices, getMonthlyHistoricalPrices } from '../data/historicalGoldPrices';

interface HistoricalDataProps {
  className?: string;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      year?: number;
      price?: number;
      date?: string;
      priceValue?: number;
    };
  }>;
  label?: string;
}

const HistoricalData: React.FC<HistoricalDataProps> = ({ className }) => {
  const [timeframe, setTimeframe] = useState<'yearly' | 'monthly'>('yearly');
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | '10y' | '20y' | '30y'>('all');

  // Process yearly data
  const yearlyData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    let filteredData = [...historicalGoldPrices];
    
    // Filter based on selected period
    switch (selectedPeriod) {
      case '10y':
        filteredData = filteredData.filter(item => item.year >= currentYear - 10);
        break;
      case '20y':
        filteredData = filteredData.filter(item => item.year >= currentYear - 20);
        break;
      case '30y':
        filteredData = filteredData.filter(item => item.year >= currentYear - 30);
        break;
      default:
        // Show all data
        break;
    }
    
    return filteredData.map(item => ({
      year: item.year,
      price: item.price,
      priceFormatted: `₹${item.price.toLocaleString('en-IN')}`
    }));
  }, [selectedPeriod]);

  // Process monthly data
  const monthlyData = useMemo(() => {
    const monthlyPrices = getMonthlyHistoricalPrices();
    return monthlyPrices.map(item => ({
      date: new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
      price: item.price,
      priceFormatted: `₹${item.price.toLocaleString('en-IN')}`,
      year: new Date(item.date).getFullYear()
    }));
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    const data = yearlyData;
    if (data.length === 0) return null;

    const prices = data.map(item => item.price);
    const maxPrice = Math.max(...prices);
    const minPrice = Math.min(...prices);
    const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    
    // Calculate growth rate
    const firstPrice = data[0]?.price || 0;
    const lastPrice = data[data.length - 1]?.price || 0;
    const totalGrowth = firstPrice > 0 ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0;
    
    // Find best and worst performing years
    const priceChanges = data.slice(1).map((item, index) => {
      const prevPrice = data[index]?.price || 0;
      const change = prevPrice > 0 ? ((item.price - prevPrice) / prevPrice) * 100 : 0;
      return { year: item.year, change };
    });
    
    const bestYear = priceChanges.reduce((best, current) => 
      current.change > best.change ? current : best, { year: 0, change: 0 });
    
    const worstYear = priceChanges.reduce((worst, current) => 
      current.change < worst.change ? current : worst, { year: 0, change: 0 });

    return {
      maxPrice,
      minPrice,
      avgPrice: Math.round(avgPrice),
      totalGrowth: Math.round(totalGrowth * 100) / 100,
      bestYear,
      worstYear,
      dataPoints: data.length
    };
  }, [yearlyData]);

  const CustomTooltip = ({ active = false, payload = [], label = '' }: TooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const price = data.price || data.priceValue;
      const year = data.year;
      
      return (
        <div className="custom-tooltip bg-gray-800 p-3 rounded-md shadow-lg border border-gray-700">
          <p className="text-amber-500 font-medium">{label}</p>
          <p className="text-white">
            <span className="text-gray-400">Price:</span> ₹{price?.toLocaleString('en-IN')}
          </p>
          {year && <p className="text-gray-400 text-sm">Year: {year}</p>}
        </div>
      );
    }
    return null;
  };

  const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`;

  return (
    <div className={`space-y-6 ${className || ''}`}>
      {/* Header with controls */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">Historical Gold Prices</h3>
            <p className="text-gray-400">Track gold price movements over the past 50+ years</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as 'yearly' | 'monthly')}
                className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="yearly">Yearly Data</option>
                <option value="monthly">Monthly Data (Recent 5 Years)</option>
              </select>
            </div>
            
            {timeframe === 'yearly' && (
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value as 'all' | '10y' | '20y' | '30y')}
                  className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="all">All Time</option>
                  <option value="30y">Last 30 Years</option>
                  <option value="20y">Last 20 Years</option>
                  <option value="10y">Last 10 Years</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-700 rounded-lg p-4 border border-slate-600">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span className="text-sm text-gray-400">Highest Price</span>
              </div>
              <div className="text-lg font-bold text-white">{formatPrice(stats.maxPrice)}</div>
            </div>
            
            <div className="bg-slate-700 rounded-lg p-4 border border-slate-600">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingDown className="w-4 h-4 text-red-400" />
                <span className="text-sm text-gray-400">Lowest Price</span>
              </div>
              <div className="text-lg font-bold text-white">{formatPrice(stats.minPrice)}</div>
            </div>
            
            <div className="bg-slate-700 rounded-lg p-4 border border-slate-600">
              <div className="flex items-center space-x-2 mb-2">
                <Activity className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-400">Average Price</span>
              </div>
              <div className="text-lg font-bold text-white">{formatPrice(stats.avgPrice)}</div>
            </div>
            
            <div className="bg-slate-700 rounded-lg p-4 border border-slate-600">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-gray-400">Total Growth</span>
              </div>
              <div className="text-lg font-bold text-white">{stats.totalGrowth.toFixed(1)}%</div>
            </div>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h4 className="text-lg font-semibold text-white mb-4">
          {timeframe === 'yearly' ? 'Yearly Gold Price Trend' : 'Monthly Gold Price Trend (Recent 5 Years)'}
        </h4>
        
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeframe === 'yearly' ? yearlyData : monthlyData}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey={timeframe === 'yearly' ? 'year' : 'date'}
                stroke="#9CA3AF"
                fontSize={12}
                tick={{ fill: '#9CA3AF' }}
                angle={timeframe === 'monthly' ? -45 : 0}
                textAnchor={timeframe === 'monthly' ? 'end' : 'middle'}
                height={timeframe === 'monthly' ? 80 : 60}
              />
              <YAxis 
                stroke="#9CA3AF"
                fontSize={12}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                tick={{ fill: '#9CA3AF' }}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="#F59E0B" 
                fillOpacity={1} 
                fill="url(#colorPrice)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Analysis */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h4 className="text-lg font-semibold text-white mb-4">Performance Highlights</h4>
            <div className="space-y-4">
              <div className="bg-slate-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">Best Performing Year</span>
                  <span className="text-green-400 font-bold">{stats.bestYear.year}</span>
                </div>
                <div className="text-sm text-gray-400">
                  Growth: +{stats.bestYear.change.toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-slate-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">Worst Performing Year</span>
                  <span className="text-red-400 font-bold">{stats.worstYear.year}</span>
                </div>
                <div className="text-sm text-gray-400">
                  Decline: {stats.worstYear.change.toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-slate-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">Data Coverage</span>
                  <span className="text-blue-400 font-bold">{stats.dataPoints} years</span>
                </div>
                <div className="text-sm text-gray-400">
                  From {yearlyData[0]?.year} to {yearlyData[yearlyData.length - 1]?.year}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h4 className="text-lg font-semibold text-white mb-4">Key Insights</h4>
            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                <p>Gold has shown remarkable long-term growth, with prices increasing from ₹540 in 1975 to over ₹85,000 in 2025.</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                <p>The best performing year was {stats.bestYear.year} with {stats.bestYear.change.toFixed(1)}% growth.</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-red-400 rounded-full mt-2 flex-shrink-0"></div>
                <p>The most challenging year was {stats.worstYear.year} with {stats.worstYear.change.toFixed(1)}% decline.</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                <p>Gold has historically served as a hedge against inflation and economic uncertainty.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoricalData; 