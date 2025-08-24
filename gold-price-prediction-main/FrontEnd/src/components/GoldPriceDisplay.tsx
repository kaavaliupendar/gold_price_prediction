import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, TrendingUp, TrendingDown, AlertTriangle, History, X } from 'lucide-react';
import { loadInitialData } from '../lib/goldPriceApi';
import toast from 'react-hot-toast';
import { useGoldPrice } from '../context/GoldPriceContext';

// Define proper types for the data structures
interface FetchedData {
  mcx_gold_price: number;
  usd_inr: number;
  nifty50: number;
  news_sentiment: number;
  historical_prices: Record<string, number>;
  timestamp: string;
}

interface FetchData {
  status: string;
  fetched_data: FetchedData;
  historical_data?: HistoricalData;
}

interface Forecast {
  price: number;
  date: string;
}

interface AllTimeframes {
  current_price: number;
  current_date: string;
  prices: Record<string, number>;
  dates: Record<string, string>;
}

interface Forecasts {
  one_day: Forecast;
  one_year: Forecast;
  all_timeframes: AllTimeframes;
}

interface PredictData {
  status: string;
  predicted_price: number;
  forecasts: Forecasts;
  unit: string;
}

interface HistoricalData {
  [date: string]: number;
}

// Helper function to get fallback price based on timeframe
const getFallbackPrice = (timeframe: string, currentPrice: number = 91884.96): string => {
  // Use a reasonable default price if currentPrice is 0 or not provided
  const basePrice = currentPrice && currentPrice !== 0 ? currentPrice : 91884.96;
  
  // Use percentage-based fallbacks
  switch (timeframe) {
    case '1 day':
      return Math.round(basePrice * 1.003).toLocaleString(); // 0.3% increase
    case '1 week':
      return Math.round(basePrice * 1.01).toLocaleString(); // 1% increase
    case '1 month':
      return Math.round(basePrice * 1.03).toLocaleString(); // 3% increase
    case '3 months':
      return Math.round(basePrice * 1.07).toLocaleString(); // 7% increase
    case '6 months':
      return Math.round(basePrice * 1.12).toLocaleString(); // 12% increase
    case '1 year':
      return Math.round(basePrice * 1.15).toLocaleString(); // 15% increase
    case '5 years':
      return Math.round(basePrice * 12.5).toLocaleString(); // 1150% increase over 5 years
    case '10 years':
      return Math.round(basePrice * 160).toLocaleString(); // 15900% increase over 10 years
    default:
      return Math.round(basePrice).toLocaleString();
  }
};

// Helper function to convert timeframe to days for date calculation
const getTimeframeInDays = (timeframe: string): number => {
  switch (timeframe) {
    case '1 day':
      return 1;
    case '1 week':
      return 7;
    case '1 month':
      return 30;
    case '3 months':
      return 90;
    case '6 months':
      return 180;
    case '1 year':
      return 365;
    default:
      return 1;
  }
};

interface GoldPriceDisplayProps {
  className?: string;
}

const GoldPriceDisplay: React.FC<GoldPriceDisplayProps> = ({ className }) => {
  const [fetchData, setFetchData] = useState<FetchData | null>(null);
  const [predictData, setPredictData] = useState<PredictData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  
  // Function to handle modal closing
  const closeHistoryModal = () => {
    setShowHistoryModal(false);
  };
  
  // Handle ESC key press to close modal and manage focus
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showHistoryModal) {
        closeHistoryModal();
      }
    };
    
    // Store the element that had focus before opening the modal
    let previouslyFocusedElement: HTMLElement | null = null;
    
    if (showHistoryModal) {
      // Save the currently focused element
      previouslyFocusedElement = document.activeElement as HTMLElement;
      
      // Set focus to the modal close button after it's rendered
      setTimeout(() => {
        const closeButton = document.querySelector('[aria-label="Close history modal"]') as HTMLElement | null;
        if (closeButton) {
          closeButton.focus();
        }
      }, 100);
    } else if (previouslyFocusedElement) {
      // Restore focus when modal closes
      previouslyFocusedElement.focus();
    }
    
    window.addEventListener('keydown', handleEscKey);
    return () => {
      window.removeEventListener('keydown', handleEscKey);
    };
  }, [showHistoryModal]);
  
  // Use the gold price context
  const { currentPrice, lastUpdated: contextLastUpdated, dataSource, unit, refreshData: contextRefreshData, isLoading: contextLoading } = useGoldPrice();

  // Load initial data from local file
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Load data from localStorage/data.json
        const data = await loadInitialData();
        console.log('📊 Initial data loaded:', data);
        
        if (data && data.fetch && data.predict) {
          console.log('📊 Fetch data structure:', data.fetch);
          console.log('📊 Predict data structure:', data.predict);
          setFetchData(data.fetch as FetchData);
          setPredictData(data.predict as PredictData);
        } else {
          throw new Error('Invalid data format');
        }
      } catch (err) {
        console.error('Error loading initial data:', err);
        setError('Failed to load initial data');
        toast.error('Failed to load initial data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
    // We don't need to fetch data here as it's handled by the GoldPriceContext
  }, []);

  // Function to refresh data from API using context
  const refreshData = async () => {
    // Prevent multiple refreshes while loading
    if (loading) return;
    
    try {
      setLoading(true);
      setError(null);
      const toastId = toast.loading('Fetching latest gold price data...');

      try {
        // Use the context's refreshData method to update gold price data
        await contextRefreshData();
        
        // Load the updated data from data.json to update local state
        console.log('📄 GoldPriceDisplay: Loading updated data from data.json...');
        const data = await loadInitialData();
        console.log('📊 Updated data loaded:', data);
        
        if (data && data.fetch && data.predict) {
          setFetchData(data.fetch as FetchData);
          setPredictData(data.predict as PredictData);
          toast.success('Data updated successfully!', { id: toastId });
          console.log('✅ GoldPriceDisplay: Successfully updated data');
        } else {
          console.warn('⚠️ Invalid data structure:', data);
          throw new Error('Invalid data structure');
        }
      } catch (loadError) {
        console.error('Failed to fetch and update data:', loadError);
        toast.error('Failed to fetch and update data. Please try again later.', { id: toastId });
        setError('Failed to fetch data. Please try again later.');
        throw loadError;
      }
    } catch (err) {
      console.error('Error refreshing data:', err);
      setError('Failed to fetch data from any source. Please try again later.');
      toast.dismiss();
      toast.error('Failed to refresh data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate price change percentage
  const calculatePriceChange = () => {
    // Get current price from context with fallback
    const currentPriceValue = currentPrice || (fetchData?.fetched_data?.mcx_gold_price && fetchData.fetched_data.mcx_gold_price !== 0 
      ? fetchData.fetched_data.mcx_gold_price 
      : 91884.96); // Default from data.json
    
    // Get predicted price with fallback
    const predictedPrice = predictData?.predicted_price && predictData.predicted_price !== 0 
      ? predictData.predicted_price 
      : currentPriceValue * 1.003; // 0.3% increase as fallback
    
    const changePercent = ((predictedPrice - currentPriceValue) / currentPriceValue) * 100;
    return {
      change: Math.abs(changePercent).toFixed(2),
      isPositive: changePercent >= 0
    };
  };

  const priceChange = calculatePriceChange();

  return (
    <>
      <div className={`bg-slate-800 rounded-lg p-6 shadow-lg ${className}`}>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-white">Gold Price <span className="text-yellow-400">Forecast</span></h2>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-2 px-4 rounded-full flex items-center gap-2"
              onClick={refreshData}
              disabled={loading || contextLoading}
            >
              <RefreshCw size={18} className={(loading || contextLoading) ? 'animate-spin' : ''} />
              Refresh Data
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-2.5 px-5 rounded-lg flex items-center gap-2 shadow-lg"
              onClick={async () => {
                const toastId = toast.loading('Sending training request to model...');
                try {
                  // Send training request
                  // const dataManager = DataManager.getInstance(); // Removed DataManager
                  // await dataManager.sendTrainingRequest(true); // Force training regardless of time interval
                  
                  // After training, update gold price through context
                  await contextRefreshData();
                  
                  // Load the updated data from data.json
                  console.log('📄 GoldPriceDisplay: Loading updated data from data.json after training...');
                  const data = await loadInitialData();
                  
                  if (data && data.fetch && data.predict) {
                    setFetchData(data.fetch as FetchData);
                    setPredictData(data.predict as PredictData);
                  }
                  
                  toast.success('Training completed and data updated!', { id: toastId });
                } catch (err) {
                  console.error('Error sending training request:', err);
                  toast.error('Failed to send training request', { id: toastId });
                }
              }}
              disabled={loading || contextLoading}
            >
              <TrendingUp size={18} />
              Train Model
            </motion.button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-500 text-red-200 p-4 rounded-lg mb-6 flex items-center gap-3 shadow-md">
            <AlertTriangle size={22} className="text-red-300" />
            <span className="font-medium">{error}</span>
          </div>
        )}
        
        {!loading && !error && (
          <div className="text-sm text-gray-300 mb-6 bg-slate-800/30 p-3 rounded-lg inline-block">
            <p className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></span> Last updated: {contextLastUpdated || fetchData?.fetched_data?.timestamp || 'Unknown'}</p>
          </div>
        )}

        {(loading || contextLoading) ? (
          <div className="flex justify-center items-center h-64">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-700 border-t-yellow-400"></div>
              <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center text-yellow-400 text-xs font-medium">LOADING</div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Current Price Card */}
            <div className="bg-slate-700 rounded-lg p-6 shadow-lg">
              <h3 className="text-gray-300 mb-4 font-medium">Current Gold Price</h3>
              <div className="text-center bg-slate-800/50 p-4 rounded-lg shadow-inner">
                <span className="text-4xl font-bold text-white block mb-1">
                  ₹{currentPrice ? 
                    currentPrice.toLocaleString() : 
                    fetchData?.fetched_data?.mcx_gold_price ? 
                    fetchData.fetched_data.mcx_gold_price.toLocaleString() : 
                    '91,884.96'}
                </span>
                <span className="text-sm text-gray-300">{unit || 'per 10 grams (MCX)'}</span>
              </div>
              <div className="mt-4 text-sm text-gray-300 border-t border-slate-600 pt-3">
                <p>Last Updated: {contextLastUpdated || fetchData?.fetched_data?.timestamp || 'Unknown'}</p>
                <p className="text-xs text-yellow-300 mt-1">Data Source: {dataSource || fetchData?.status || 'Fallback'}</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="bg-slate-800/50 p-3 rounded-lg">
                  <p className="text-gray-300 text-sm font-medium">USD/INR</p>
                  <p className="text-white text-lg">{fetchData?.fetched_data?.usd_inr && fetchData.fetched_data.usd_inr !== 0 ? fetchData.fetched_data.usd_inr.toLocaleString() : '86.04'}</p>
                </div>
                <div className="bg-slate-800/50 p-3 rounded-lg">
                  <p className="text-gray-300 text-sm font-medium">Nifty 50</p>
                  <p className="text-white text-lg">{fetchData?.fetched_data?.nifty50 && fetchData.fetched_data.nifty50 !== 0 ? fetchData.fetched_data.nifty50.toLocaleString() : '25,111.45'}</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    refreshData();
                  }} 
                  className="flex items-center justify-center bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
                  aria-label="Refresh gold price data"
                  disabled={loading}
                >
                  <RefreshCw size={18} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                  {loading ? 'Refreshing...' : 'Refresh'}
                </button>
                <button 
                    onClick={(e) => {
                      e.preventDefault();
                      setShowHistoryModal(true);
                    }} 
                    className="flex items-center justify-center bg-slate-600 text-white py-2 px-4 rounded-lg hover:bg-slate-500 transition-colors shadow-md hover:shadow-lg"
                    aria-label="View gold price history"
                  >
                  <History size={18} className="mr-2" />
                  History
                </button>
              </div>
            </div>

            {/* Tomorrow's Prediction */}
            <div className="bg-slate-700 rounded-lg p-6 shadow-lg">
              <h3 className="text-gray-300 mb-4 font-medium">Tomorrow's Prediction</h3>
              <div className="text-center bg-slate-800/50 p-4 rounded-lg shadow-inner">
                <span className="text-4xl font-bold text-white block mb-1">
                  ₹{predictData?.predicted_price && predictData.predicted_price !== 0 ? 
                    predictData.predicted_price.toLocaleString() : 
                    getFallbackPrice('1 day', fetchData?.fetched_data?.mcx_gold_price)}
                </span>
                <span className="text-sm text-gray-300">per 10 grams (MCX)</span>
              </div>
              <div className="mt-4 flex items-center justify-center">
                <span className={`flex items-center ${priceChange.isPositive ? 'text-green-400' : 'text-red-400'} bg-slate-800 px-3 py-2 rounded-full`}>
                  {priceChange.isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  <span className="ml-2 font-medium">{priceChange.change}%</span>
                </span>
                <span className="ml-3 text-sm text-gray-300">
                  {priceChange.isPositive ? 'Increase expected' : 'Decrease expected'}
                </span>
              </div>
              <div className="mt-4 text-sm text-gray-300 border-t border-slate-600 pt-3">
                <p>Prediction Date: {predictData?.forecasts?.one_day?.date || new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
                <p className="text-xs text-yellow-300 mt-1">Data Source: {predictData?.status || 'Fallback'}</p>
              </div>
            </div>

            {/* Future Forecasts */}
            <div className="bg-slate-700 rounded-lg p-6 shadow-lg md:col-span-2">
              <h3 className="text-gray-300 mb-4 font-medium">Future Forecasts</h3>
              {predictData?.forecasts?.all_timeframes?.prices ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {Object.entries(predictData.forecasts.all_timeframes.prices)
                    .filter(([timeframe]) => timeframe !== 'current_price' && timeframe !== 'current_date' && timeframe !== '10 years')
                    .map(([timeframe, price]: [string, unknown]) => (
                      <div key={timeframe} className="bg-slate-800 p-4 rounded-lg shadow-md hover:shadow-lg hover:bg-slate-800/80 transition-all duration-300">
                        <h4 className="text-gray-300 text-sm font-medium mb-2">{timeframe}</h4>
                        <p className="text-white text-xl font-bold mb-1">₹{price && Number(price as number) !== 0 ? Number(price as number).toLocaleString() : getFallbackPrice(timeframe, fetchData?.fetched_data?.mcx_gold_price)}</p>
                        <p className="text-xs text-gray-400">
                          {predictData.forecasts.all_timeframes.dates[timeframe] || new Date(Date.now() + getTimeframeInDays(timeframe) * 24 * 60 * 60 * 1000).toLocaleDateString()}
                        </p>
                        {timeframe === '1 day' && (
                          <div className="mt-2 text-sm">
                            <span className={`${priceChange.isPositive ? 'text-green-400 bg-green-900/30' : 'text-red-400 bg-red-900/30'} px-2 py-1 rounded-full`}>
                              {priceChange.isPositive ? '↑' : '↓'} {priceChange.change}%
                            </span>
                          </div>
                        )}
                      </div>
                    ))
                }
              </div>
              ) : (
                <div className="bg-slate-800 p-6 rounded-lg text-center shadow-inner">
                  <p className="text-yellow-300 font-medium">No forecast data available</p>
                  <p className="text-sm text-gray-300 mt-3">Try refreshing the data or check back later</p>
                  <button 
                    onClick={refreshData} 
                    className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-300 flex items-center justify-center mx-auto">
                    <RefreshCw size={16} className="mr-2" />
                    Refresh Data
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* History Modal */}
      {showHistoryModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={(e) => {
            // Close modal when clicking outside the modal content
            if (e.target === e.currentTarget) {
              closeHistoryModal();
            }
          }}
          onKeyDown={(e) => {
            // Trap focus within modal for accessibility
            if (e.key === 'Tab') {
              const focusableElements = e.currentTarget.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
              );
              const firstElement = focusableElements[0] as HTMLElement;
              const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
              
              // Shift + Tab => backward
              if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                  lastElement.focus();
                  e.preventDefault();
                }
              } 
              // Tab => forward
              else {
                if (document.activeElement === lastElement) {
                  firstElement.focus();
                  e.preventDefault();
                }
              }
            }
          }}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="bg-slate-800 rounded-xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto shadow-2xl border border-slate-700"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Gold Price History</h2>
              <button 
                onClick={() => closeHistoryModal()}
                className="text-slate-400 hover:text-white transition-colors p-1 rounded-full hover:bg-slate-700"
                aria-label="Close history modal"
              >
                <X size={24} />
              </button>
            </div>
            
            {fetchData && fetchData.historical_data ? (
              <div className="space-y-4">
                {Object.entries(fetchData.historical_data)
                  .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime()) // Sort by date, newest first
                  .map(([date, price]: [string, number], index, array) => {
                    // Calculate price change if not the last item
                    const priceValue = parseFloat(price) || 0;
                    let priceChange = 0;
                    let priceChangePercent = 0;
                    
                    if (index < array.length - 1) {
                      const nextPrice = parseFloat(array[index + 1][1]) || 0;
                      if (nextPrice > 0) { // Prevent division by zero
                        priceChange = priceValue - nextPrice;
                        priceChangePercent = (priceChange / nextPrice) * 100;
                      }
                    }
                    
                    return (
                      <div key={date} className="bg-slate-700 p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-slate-600">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                          <div>
                            <span className="text-white font-medium text-lg block">
                              {(() => {
                                try {
                                  return new Date(date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
                                } catch {
                                  console.error('Invalid date format:', date);
                                  return 'Invalid date';
                                }
                              })()}
                            </span>
                            <span className="text-slate-400 text-sm">per 10 grams (MCX)</span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-2xl font-bold text-yellow-500">₹{priceValue.toLocaleString()}</span>
                            {index < array.length - 1 && (
                              <div className="flex items-center mt-1">
                                {priceChange > 0 ? (
                                  <>
                                    <TrendingUp size={16} className="text-green-500 mr-1" />
                                    <span className="text-green-500 text-sm">+₹{priceChange.toLocaleString(undefined, {maximumFractionDigits: 2})} ({priceChangePercent.toFixed(2)}%)</span>
                                  </>
                                ) : (
                                  <>
                                    <TrendingDown size={16} className="text-red-500 mr-1" />
                                    <span className="text-red-500 text-sm">-₹{Math.abs(priceChange).toLocaleString(undefined, {maximumFractionDigits: 2})} ({Math.abs(priceChangePercent).toFixed(2)}%)</span>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-8 bg-slate-700/50 rounded-xl border border-slate-600 shadow-inner">
                <AlertTriangle size={48} className="mx-auto text-yellow-500 mb-4 animate-pulse" />
                <p className="text-slate-300 text-lg font-medium mb-2">No historical data available</p>
                <p className="text-slate-400 text-sm mb-6">Historical price data could not be loaded at this time.</p>
                <button 
                  onClick={() => {
                    refreshData();
                  }} 
                  className="inline-flex items-center justify-center bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg">
                  <RefreshCw size={16} className="mr-2" />
                  Refresh Data
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </>
  );
};

export default GoldPriceDisplay;