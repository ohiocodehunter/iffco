const express = require('express');
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Route files
const auth = require('./routes/auth');
const farmers = require('./routes/farmers');
const soilSamples = require('./routes/soilSamples');
const reports = require('./routes/reports');
const recommendations = require('./routes/recommendations');

// Mount routers
app.use('/api/auth', auth);
app.use('/api/farmers', farmers);
app.use('/api/soil-samples', soilSamples);
app.use('/api/reports', reports);
app.use('/api/recommendations', recommendations);

// Basic route
app.get('/', (req, res) => {
  res.send('CHIPCO Kisan Portal API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
