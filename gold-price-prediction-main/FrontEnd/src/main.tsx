import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import DataManager from './lib/dataManager'; // Import DataManager class
import { GoldPriceProvider } from './context/GoldPriceContext';

// Initialize background data fetching
const dataManager = DataManager.getInstance();
dataManager.fetchAndStoreData();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoldPriceProvider>
      <App />
    </GoldPriceProvider>
  </StrictMode>
);
