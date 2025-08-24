export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface GoldPrice {
  id: string;
  price: number;
  timestamp: string;
  currency: string;
  unit: string;
  source?: string;
}

export interface Forecast {
  id: string;
  period: '1d' | '1w' | '1m' | '1y' | '5y' | '10y';
  predicted_price: number;
  confidence: number;
  factors: string[];
  target_date: string;
  created_at: string;
}

export interface Alert {
  id: string;
  user_id: string;
  target_price: number;
  condition: 'above' | 'below';
  is_active: boolean;
  email_sent: boolean;
  created_at: string;
  updated_at: string;
}

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  url: string;
  published_at: string;
  impact_score: number;
  sentiment: number;
}

export interface MarketFactor {
  id: string;
  name: string;
  value: number;
  change_value: number;
  change_percent: number;
  last_updated: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  message: string;
  response?: string;
  timestamp: string;
}

export interface TradingSignal {
  id: string;
  action: 'buy' | 'sell' | 'hold';
  confidence: number;
  reason: string;
  current_price: number;
  timestamp: string;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}

export interface PythonApiData {
  mcx_gold_price: number;
  usd_inr: number;
  nifty50: number;
  news_sentiment: number;
  historical_prices: {
    [key: string]: number;
  };
  last_updated?: string;
}

export interface PredictionResponse {
  status: string;
  predictions: {
    prices: {
      [key: string]: number;
    };
    dates: {
      [key: string]: string;
    };
    current_price: number;
    current_date: string;
  };
  unit: string;
  last_updated?: string;
}