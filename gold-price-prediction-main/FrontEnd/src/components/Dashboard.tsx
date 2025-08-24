import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Activity, DollarSign, BarChart3, Bell, LogOut, AlertTriangle, Calendar } from 'lucide-react';
import { signOut } from '../lib/supabase';
import { getMarketData, getPredictions, generateTradingSignal } from '../lib/api';
import { PythonApiData, PredictionResponse, User } from '../types';
import { supabase } from '../lib/supabase';

import CandlestickChart from './CandlestickChart';
import ForecastPanel from './ForecastPanel';
import MarketFactors from './MarketFactors';
import NewsPanel from './NewsPanel';
import AlertsPanel from './AlertsPanel';
import HistoricalData from './HistoricalData';
import GoldPriceDisplay from './GoldPriceDisplay';
import toast from 'react-hot-toast';
import { MARKET_DATA_FILE, PREDICTIONS_FILE, LAST_UPDATE_TIME } from '../lib/dataManager';
import { useGoldPrice } from '../context/GoldPriceContext';

interface DashboardProps {
  onSignOut: () => void;
}

interface TradingSignal {
  action: 'buy' | 'sell' | 'hold';
  confidence: number;
  reason: string;
  current_price: number;
  timestamp: string;
}

const Dashboard: React.FC<DashboardProps> = ({ onSignOut }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [marketData, setMarketData] = useState<PythonApiData | null>(null);
  const [predictions, setPredictions] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [tradingSignal, setTradingSignal] = useState<TradingSignal | null>(null);
  const [dataStatus, setDataStatus] = useState<'available' | 'loading' | 'no-data'>('loading');
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  
  // Use the gold price context
  const { currentPrice, lastUpdated: contextLastUpdated, dataSource, isLoading: contextLoading } = useGoldPrice();

    const loadDataFromFiles = useCallback(async () => {
    console.log('📱 App: Loading data from stored files...');
    console.log('📱 App: Starting data loading process...');
    setLoading(true);
    
    try {
      // Remove cache logic: always fetch from data.json
      // const lastUpdateTime = localStorage.getItem(LAST_UPDATE_TIME);
      // const currentTime = new Date().getTime();
      // const dataAge = lastUpdateTime ? currentTime - parseInt(lastUpdateTime) : Infinity;
      // const maxAge = 5 * 60 * 1000; // 5 minutes cache
      // if (dataAge < maxAge) { ... }
      // Only fetch from data.json
      console.log('📱 App: Loading from data.json (always, no cache)...');
      const response = await fetch('/data.json');
      console.log('📱 App: Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('📱 App: Data received from data.json:', data);
        
        // Process market data
        if (data.fetch && data.fetch.fetched_data) {
          console.log('📊 App: Processing fetch data:', data.fetch);
          const marketDataToStore = {
            mcx_gold_price: data.fetch.fetched_data.mcx_gold_price,
            usd_inr: data.fetch.fetched_data.usd_inr,
            nifty50: data.fetch.fetched_data.nifty50,
            news_sentiment: data.fetch.fetched_data.news_sentiment,
            historical_prices: data.fetch.fetched_data.historical_prices,
            last_updated: data.fetch.fetched_data.timestamp,
            data_source: 'data.json'
          };
          
          localStorage.setItem(MARKET_DATA_FILE, JSON.stringify(marketDataToStore));
          console.log('📱 App: Stored market data:', marketDataToStore);
        }
        
        // Process predictions data
        if (data.predict && data.predict.forecasts?.all_timeframes) {
          console.log('🔮 App: Processing predict data:', data.predict);
          const predictionsToStore = {
            status: 'success',
            current_price: data.predict.forecasts.all_timeframes.current_price,
            current_date: data.predict.forecasts.all_timeframes.current_date,
            predictions: {
              prices: data.predict.forecasts.all_timeframes.prices,
              dates: data.predict.forecasts.all_timeframes.dates
            },
            unit: data.predict.unit || 'per 10 grams in INR',
            last_updated: data.fetch.fetched_data.timestamp,
            data_source: 'data.json'
          };
          
          localStorage.setItem(PREDICTIONS_FILE, JSON.stringify(predictionsToStore));
          console.log('📱 App: Stored predictions:', predictionsToStore);
          localStorage.setItem(LAST_UPDATE_TIME, new Date().getTime().toString());
        }
        
        // Get the processed data
        const marketData = getMarketData();
        const predictions = getPredictions();
        const lastUpdateTime = new Date(data.fetch.fetched_data?.timestamp || new Date().toISOString());
        
        if (marketData && predictions) {
          console.log('✅ App: Data loaded successfully');
          
          // Validate that we have valid data from API
          console.log('🔍 App: Validating market data:', marketData);
          console.log('🔍 App: Validating predictions:', predictions);
          
          // Check if market data is valid
          if (!marketData.mcx_gold_price || marketData.mcx_gold_price === 0) {
            console.log('❌ App: Invalid market data from API - mcx_gold_price is missing or zero');
            console.log('🔍 App: Market data structure:', JSON.stringify(marketData, null, 2));
            setDataStatus('no-data');
            return;
          }
          
          // Check if predictions are valid
          if (!predictions.predictions || !predictions.predictions.prices || Object.keys(predictions.predictions.prices).length === 0) {
            console.log('❌ App: Invalid predictions from API - predictions structure is missing');
            console.log('🔍 App: Predictions structure:', JSON.stringify(predictions, null, 2));
            setDataStatus('no-data');
            return;
          }
          
          setMarketData(marketData);
          setPredictions(predictions);
          setLastUpdate(lastUpdateTime);
          setDataStatus('available');
          
          // Generate trading signal
          const signal = generateTradingSignal(marketData.mcx_gold_price, predictions, marketData);
          setTradingSignal(signal);
        } else {
          console.log('❌ App: No data available from API');
          setDataStatus('no-data');
          // Don't automatically fetch from API to prevent infinite loops
          // User can manually refresh if needed
        }
        
        console.log('📱 App: Data loading process completed');
      } else {
        console.log('❌ App: Failed to load data.json');
        setDataStatus('no-data');
      }
    } catch (error) {
      console.error('❌ App: Error loading data from data.json:', error);
      setDataStatus('no-data');
      // Don't automatically fetch from API to prevent infinite loops
      // User can manually refresh if needed
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDataFromFiles();
    // Fetch user info from Supabase
    supabase.auth.getUser().then(({ data }) => {
      if (data && data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email,
          full_name: data.user.user_metadata?.full_name || '',
          avatar_url: data.user.user_metadata?.avatar_url || '',
          created_at: data.user.created_at,
        });
        setProfilePhoto(data.user.user_metadata?.avatar_url || null);
      }
    });
  }, [loadDataFromFiles]);

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        setProfilePhoto(ev.target?.result as string);
        // Here you would upload to Supabase Storage and update user metadata
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      onSignOut();
      toast.success('Signed out successfully');
    } catch {
      toast.error('Failed to sign out');
    }
  };

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const getSignalColor = (action: string) => {
    switch (action) {
      case 'buy': return 'text-green-400';
      case 'sell': return 'text-red-400';
      default: return 'text-yellow-400';
    }
  };

  const getSignalIcon = (action: string) => {
    switch (action) {
      case 'buy': return TrendingUp;
      case 'sell': return TrendingDown;
      default: return Activity;
    }
  };

  if (loading || contextLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-yellow-400 mx-auto mb-6"></div>
          <p className="text-gray-300 text-lg">Loading Gold Price Data...</p>
          <p className="text-gray-500 text-sm mt-2">Reading from stored files...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.div 
                className="bg-gradient-to-r from-yellow-400 to-orange-500 p-3 rounded-2xl shadow-lg"
                whileHover={{ scale: 1.05, rotate: 5 }}
              >
                <TrendingUp className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-white">Gold Price Predictor</h1>
                <div className="flex items-center space-x-3">
                  <p className="text-sm text-gray-400">
                    Last updated: {contextLastUpdated || (lastUpdate ? lastUpdate.toLocaleTimeString() : 'Unknown')}
                  </p>
                  <div className="flex items-center space-x-2">
                    {dataStatus === 'available' ? (
                      <Activity className="w-4 h-4 text-green-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    )}
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      dataStatus === 'available' 
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {dataStatus === 'available' ? `Data Source: ${dataSource || 'Unknown'}` : 'No Data'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {/* Profile Button */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen((open) => !open)}
                className="flex items-center space-x-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl transition-colors focus:outline-none"
              >
                {profilePhoto ? (
                  <img src={profilePhoto || ''} alt="Profile" className="w-8 h-8 rounded-full object-cover border-2 border-yellow-400" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold">
                    {user?.email ? user.email[0].toUpperCase() : <LogOut className="w-5 h-5" />}
                  </div>
                )}
                <span className="text-white font-medium hidden md:block">Profile</span>
              </button>
              {/* Profile Dropdown/Modal */}
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-lg z-50 p-5">
                  <div className="flex flex-col items-center space-y-2">
                    <label htmlFor="profile-photo-upload" className="cursor-pointer">
                      {profilePhoto ? (
                        <img src={profilePhoto || ''} alt="Profile" className="w-16 h-16 rounded-full object-cover border-2 border-yellow-400" />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-yellow-500 flex items-center justify-center text-white text-2xl font-bold">
                          {user?.email ? user.email[0].toUpperCase() : '?'}
                        </div>
                      )}
                      <input
                        id="profile-photo-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProfilePhotoChange}
                      />
                    </label>
                    <div className="text-center">
                      <div className="text-white font-semibold text-lg">{user?.full_name || 'User'}</div>
                      <div className="text-gray-400 text-sm">{user?.email || 'No email'}</div>
                    </div>
                    <div className="w-full border-t border-slate-700 my-2"></div>
                    <button
                      onClick={handleSignOut}
                      className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors mt-2"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Data Status Banner */}
          {dataStatus === 'no-data' && (
            <div className="mt-4 p-4 bg-amber-900/50 border border-amber-600 rounded-xl">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <div>
                  <p className="text-amber-200 font-medium">No Data Available</p>
                  <p className="text-amber-300 text-sm">
                    Data is being fetched in the background. Please refresh the page in a moment.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      {dataStatus === 'available' && marketData && predictions ? (
        <div className="container mx-auto px-4 py-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-400 text-sm font-medium">Current Gold Price</h3>
                <DollarSign className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                                    {formatPrice(currentPrice || marketData.mcx_gold_price || 0)}
              </div>
              <p className="text-sm text-gray-400">per 10 grams (MCX)</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-400 text-sm font-medium">USD/INR</h3>
                <Activity className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                ₹{(marketData.usd_inr && marketData.usd_inr !== 0 ? marketData.usd_inr : 86.04).toFixed(2)}
              </div>
              <p className="text-sm text-gray-400">exchange rate</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-400 text-sm font-medium">Nifty 50</h3>
                <BarChart3 className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                {(marketData.nifty50 && marketData.nifty50 !== 0 ? marketData.nifty50 : 25111.45).toLocaleString()}
              </div>
              <p className="text-sm text-gray-400">index value</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-400 text-sm font-medium">Trading Signal</h3>
                {tradingSignal && React.createElement(getSignalIcon(tradingSignal.action), {
                  className: `w-5 h-5 ${getSignalColor(tradingSignal.action)}`
                })}
              </div>
              <div className={`text-3xl font-bold ${tradingSignal ? getSignalColor(tradingSignal.action) : 'text-white'}`}>
                {tradingSignal ? tradingSignal.action.toUpperCase() : 'HOLD'}
              </div>
              <p className="text-sm text-gray-400">
                {tradingSignal ? `${(tradingSignal.confidence * 100).toFixed(0)}% confidence` : 'No signal'}
              </p>
            </motion.div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 mb-6 bg-slate-800/80 backdrop-blur-sm rounded-2xl p-1 border border-slate-700/50">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'forecast', label: 'Forecast', icon: TrendingUp },
              { id: 'history', label: 'History', icon: Calendar },
              { id: 'factors', label: 'Market Factors', icon: Activity },
              { id: 'news', label: 'News', icon: Activity },
              { id: 'alerts', label: 'Alerts', icon: Bell }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <motion.div 
            className="min-h-96"
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'overview' && (
              <>
                <GoldPriceDisplay className="mb-6" />
                <CandlestickChart data={marketData} predictions={predictions} />
              </>
            )}
            
            {activeTab === 'forecast' && (
              <ForecastPanel predictions={predictions} />
            )}
            
            {activeTab === 'history' && (
              <HistoricalData />
            )}
            
            {activeTab === 'factors' && (
              <MarketFactors data={marketData} />
            )}
            
            {activeTab === 'news' && (
              <NewsPanel sentiment={marketData.news_sentiment} />
            )}
            
            {activeTab === 'alerts' && (
              <AlertsPanel currentPrice={marketData.mcx_gold_price} />
            )}
          </motion.div>

          {/* Floating Chat Bot */}
          {/* Removed FloatingChatBot as it was removed from imports */}
        </div>
      ) : (
        <div className="container mx-auto px-4 py-16 text-center">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">No Market Data Available</h2>
          <p className="text-gray-400 mb-6">
            Data is being fetched and stored in the background. Please refresh the page in a moment.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-medium transition-all"
          >
            Refresh Page
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;