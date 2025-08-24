// Simple Express server to handle updating data.json
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(express.json());
app.use(cors());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Add a route to check server status
app.get('/api/status', (req, res) => {
  res.status(200).json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Route to update data.json
app.post('/api/update-data', (req, res) => {
  try {
    const data = req.body;
    
    // Validate data structure
    if (!data.fetch?.fetched_data?.mcx_gold_price || !data.predict?.predicted_price) {
      return res.status(400).json({ error: 'Invalid data structure' });
    }
    
    // Write to data.json in the public folder
    const dataPath = path.join(__dirname, 'public', 'data.json');
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    
    console.log('✅ data.json updated successfully');
    return res.status(200).json({ success: true, message: 'data.json updated successfully' });
  } catch (error) {
    console.error('❌ Error updating data.json:', error);
    return res.status(500).json({ error: 'Failed to update data.json' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});