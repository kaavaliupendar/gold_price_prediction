# Gold Price Prediction Project

A comprehensive machine learning project for predicting gold prices using historical data and real-time market factors.

## 🏗️ Project Structure

```
gold-price-prediction-project/
├── backEnd/                 # Python backend with ML models
│   ├── data/               # Historical gold price data
│   ├── models/             # Trained ML models
│   ├── main.py            # FastAPI server
│   ├── train_model.py     # Model training script
│   ├── predict_model.py   # Prediction script
│   └── requirements.txt   # Python dependencies
├── FrontEnd/              # React/TypeScript frontend
│   ├── src/              # Source code
│   ├── public/           # Static assets
│   └── package.json      # Node.js dependencies
└── model/                # Jupyter notebooks and datasets
    ├── real dataset/     # Real gold price datasets
    └── model evaluation/ # Model evaluation notebooks
```

## 🚀 Features

- **Real-time Gold Price Prediction**: LSTM-based machine learning model
- **Interactive Dashboard**: React-based frontend with charts and analytics
- **Historical Data Analysis**: Comprehensive data visualization
- **Market Factor Integration**: Multiple market indicators
- **API Integration**: RESTful API for predictions
- **Authentication**: User authentication with Supabase

## 🛠️ Tech Stack

### Backend
- **Python 3.11+**
- **FastAPI** - Web framework
- **TensorFlow/Keras** - Machine learning
- **Pandas** - Data manipulation
- **NumPy** - Numerical computing
- **Scikit-learn** - Machine learning utilities

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Supabase** - Authentication & Database

## 📦 Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- Git

### Backend Setup
```bash
cd backEnd
pip install -r requirements.txt
python main.py
```

### Frontend Setup
```bash
cd FrontEnd
npm install
npm run dev
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `backEnd` directory:
```env
NEWS_API_KEY=your_news_api_key_here
```

Create a `.env` file in the `FrontEnd` directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabase Setup
1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key
3. Add them to your FrontEnd `.env` file

## 📈 Usage

1. Start the backend server:
   ```bash
   cd backEnd
   python main.py
   ```

2. Start the frontend development server:
   ```bash
   cd FrontEnd
   npm run dev
   ```

3. Access the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000

## 📊 Model Performance

- **Accuracy**: 96% on historical data
- **Model Type**: LSTM (Long Short-Term Memory)
- **Features**: Historical prices, market indicators, technical analysis

## 🔍 API Endpoints

- `GET /` - Health check
- `GET /predict` - Get gold price prediction
- `GET /historical` - Get historical price data
- `POST /train` - Retrain the model

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Gold price data sources
- Open-source machine learning libraries
- React and TypeScript communities
- Supabase for authentication services
