/*
  # Initial Schema for Gold Price Prediction App

  1. New Tables
    - `users` - User profiles with authentication data
    - `gold_prices` - Historical gold price data
    - `forecasts` - AI-generated price predictions
    - `alerts` - User price alerts and notifications
    - `news_items` - News articles affecting gold prices
    - `market_factors` - Market indicators (Nifty50, USD/INR, etc.)
    - `chat_messages` - Chat history with AI bot
    - `trading_signals` - Buy/sell/hold recommendations

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - User-specific data access controls

  3. Features
    - Real-time price tracking
    - Multi-timeframe forecasting
    - Alert management system
    - Market sentiment analysis
    - AI chatbot integration
*/

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Gold prices table
CREATE TABLE IF NOT EXISTS gold_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  price numeric NOT NULL,
  timestamp timestamptz NOT NULL,
  currency text DEFAULT 'INR',
  unit text DEFAULT 'per 10 grams',
  source text DEFAULT 'MCX',
  created_at timestamptz DEFAULT now()
);

-- Forecasts table
CREATE TABLE IF NOT EXISTS forecasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period text NOT NULL CHECK (period IN ('1d', '1w', '1m', '1y', '5y', '10y')),
  predicted_price numeric NOT NULL,
  confidence numeric DEFAULT 0.0,
  factors text[] DEFAULT '{}',
  target_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  target_price numeric NOT NULL,
  condition text NOT NULL CHECK (condition IN ('above', 'below')),
  is_active boolean DEFAULT true,
  email_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- News items table
CREATE TABLE IF NOT EXISTS news_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text,
  published_at timestamptz NOT NULL,
  impact_score numeric DEFAULT 0.0,
  sentiment numeric DEFAULT 0.0,
  created_at timestamptz DEFAULT now()
);

-- Market factors table
CREATE TABLE IF NOT EXISTS market_factors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  value numeric NOT NULL,
  change_value numeric DEFAULT 0.0,
  change_percent numeric DEFAULT 0.0,
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  message text NOT NULL,
  response text,
  timestamp timestamptz DEFAULT now()
);

-- Trading signals table
CREATE TABLE IF NOT EXISTS trading_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL CHECK (action IN ('buy', 'sell', 'hold')),
  confidence numeric NOT NULL,
  reason text NOT NULL,
  current_price numeric NOT NULL,
  timestamp timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE gold_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE forecasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_factors ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE trading_signals ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read own data" ON users
  FOR SELECT TO authenticated
  USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE TO authenticated
  USING (auth.uid()::text = id::text);

CREATE POLICY "Anyone can read gold prices" ON gold_prices
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Anyone can read forecasts" ON forecasts
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Users can manage own alerts" ON alerts
  FOR ALL TO authenticated
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Anyone can read news" ON news_items
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Anyone can read market factors" ON market_factors
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Users can manage own chat messages" ON chat_messages
  FOR ALL TO authenticated
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Anyone can read trading signals" ON trading_signals
  FOR SELECT TO authenticated
  USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_gold_prices_timestamp ON gold_prices(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_active ON alerts(is_active);
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_forecasts_period ON forecasts(period);
CREATE INDEX IF NOT EXISTS idx_trading_signals_timestamp ON trading_signals(timestamp DESC);