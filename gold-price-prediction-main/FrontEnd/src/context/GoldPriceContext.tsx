import React, { createContext, useState, useContext, useEffect } from 'react';
import { loadInitialData } from '../lib/goldPriceApi';

interface GoldPriceContextType {
  currentPrice: number;
  lastUpdated: string;
  dataSource: string;
  unit: string;
  updateGoldPrice: (price: number, timestamp: string, source: string) => void;
  refreshData: () => Promise<void>;
  isLoading: boolean;
}

const GoldPriceContext = createContext<GoldPriceContextType | undefined>(undefined);

export const GoldPriceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [dataSource, setDataSource] = useState<string>('loading');
  const [unit, setUnit] = useState<string>('per 10 grams (MCX)');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load initial data when the context is first created
  useEffect(() => {
    loadGoldPriceData();
  }, []);

  // Function to load gold price data from data.json
  const loadGoldPriceData = async () => {
    try {
      setIsLoading(true);
      const data = await loadInitialData();
      
      if (data && data.fetch && data.fetch.fetched_data) {
        setCurrentPrice(data.fetch.fetched_data.mcx_gold_price || 0);
        setLastUpdated(data.fetch.fetched_data.timestamp || new Date().toLocaleString());
        setDataSource(data.fetch.status || 'fallback');
        setUnit(data.predict?.unit || 'per 10 grams (MCX)');
      }
    } catch (error) {
      console.error('Error loading gold price data in context:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to update gold price data
  const updateGoldPrice = (price: number, timestamp: string, source: string) => {
    setCurrentPrice(price);
    setLastUpdated(timestamp);
    setDataSource(source);
  };

  // Function to refresh data
const refreshData = async () => {
  try {
    setIsLoading(true);
    console.log('🔄 Refreshing gold price data...');
    
    // First fetch new data from API and update data.json
    const { fetchGoldPriceData, getGoldPricePredictions } = await import('../lib/goldPriceApi');
    
    // Fetch current price data first
    await fetchGoldPriceData().catch(err => console.error('Error fetching gold price data:', err));
    
    // Then immediately fetch prediction data
    await getGoldPricePredictions().catch(err => console.error('Error fetching predictions:', err));
    
    // Use DataManager to ensure localStorage is updated
    const dataManager = (await import('../lib/dataManager')).default.getInstance();
    await dataManager.fetchAndStoreData(true); // Force refresh
    
    // Load the updated data
    await loadGoldPriceData();
    console.log('✅ Gold price data refreshed successfully');
    return true;
  } catch (error) {
    console.error('Error refreshing gold price data:', error);
    return false;
  } finally {
    setIsLoading(false);
  }
};

  return (
    <GoldPriceContext.Provider
      value={{
        currentPrice,
        lastUpdated,
        dataSource,
        unit,
        updateGoldPrice,
        refreshData,
        isLoading
      }}
    >
      {children}
    </GoldPriceContext.Provider>
  );
};

// Custom hook to use the gold price context
export const useGoldPrice = () => {
  const context = useContext(GoldPriceContext);
  if (context === undefined) {
    throw new Error('useGoldPrice must be used within a GoldPriceProvider');
  }
  return context;
};