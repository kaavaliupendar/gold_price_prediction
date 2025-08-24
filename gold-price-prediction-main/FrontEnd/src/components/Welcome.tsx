import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Bell, ArrowRight, Sparkles, Zap, Target } from 'lucide-react';

interface WelcomeProps {
  onGetStarted: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ onGetStarted }) => {
  const features = [
    {
      icon: TrendingUp,
      title: 'AI-Powered Predictions',
      description: 'Advanced LSTM models analyze market patterns to forecast gold prices with high accuracy',
      color: 'from-yellow-400 to-orange-500'
    },
    {
      icon: Zap,
      title: 'Real-Time Market Data',
      description: 'Live gold prices, Nifty50 index, USD/INR rates, and news sentiment analysis',
      color: 'from-blue-400 to-cyan-500'
    },
    {
      icon: Target,
      title: 'Smart Trading Signals',
      description: 'Get AI-generated buy, sell, or hold recommendations based on market conditions',
      color: 'from-green-400 to-emerald-500'
    },
    {
      icon: Bell,
      title: 'Price Alerts & Notifications',
      description: 'Set custom price targets and receive instant email notifications',
      color: 'from-purple-400 to-pink-500'
    }
  ];

  const stats = [
    { value: '90%', label: 'Prediction Accuracy' },
    { value: '24/7', label: 'Market Monitoring' },
    { value: '<1s', label: 'Real-Time Updates' },
    { value: '10+', label: 'Market Indicators' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmQ3MDAiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iNCIvPjwvZz48L2c+PC9zdmc+')] opacity-20"></div>
        
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-yellow-400 rounded-full opacity-20"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight 
            }}
            animate={{ 
              y: [null, -20, 20, -20],
              x: [null, 10, -10, 10]
            }}
            transition={{ 
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center mb-6">
            <motion.div 
              className="bg-gradient-to-r from-yellow-400 to-yellow-600 p-4 rounded-2xl shadow-2xl"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <TrendingUp className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          
          <motion.h1 
            className="text-6xl md:text-7xl font-bold text-white mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            Gold Price <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">Predictor</span>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            Harness the power of AI and machine learning to predict gold prices with unprecedented accuracy. 
            Make informed investment decisions with real-time market analysis.
          </motion.p>

          {/* Stats */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="group relative bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-yellow-400/50 transition-all duration-300"
              whileHover={{ y: -10, scale: 1.02 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
            >
              <div className={`bg-gradient-to-r ${feature.color} p-3 rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-300 text-sm leading-relaxed">{feature.description}</p>
              
              {/* Hover effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-orange-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Section */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 max-w-2xl mx-auto">
            <div className="flex items-center justify-center mb-6">
              <Sparkles className="w-8 h-8 text-yellow-400 mr-3" />
              <h2 className="text-3xl font-bold text-white">Ready to Start Trading Smarter?</h2>
            </div>
            
            <p className="text-gray-300 mb-8 text-lg">
              Join thousands of investors who trust our AI-powered predictions to make profitable gold trading decisions.
            </p>
            
            <motion.button
              onClick={onGetStarted}
              className="group relative bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-12 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 shadow-2xl hover:shadow-yellow-500/25"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="flex items-center">
                Get Started Now
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </span>
              
              {/* Button glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity -z-10" />
            </motion.button>
            
           
          </div>
        </motion.div>

        {/* Floating Action Indicators */}
        <div className="fixed bottom-8 right-8 flex flex-col space-y-4">
          <motion.div
            className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 2, duration: 0.5 }}
          >
            🟢 Live Market Data
          </motion.div>
          <motion.div
            className="bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 2.5, duration: 0.5 }}
          >
            🤖 AI Assistant Ready
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;