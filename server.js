require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const productRoutes = require('./routes/productRoutes');
const colorRoutes = require('./routes/colorRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const imagesDir = path.join(__dirname, 'public', 'images');
const productsImagesDir = path.join(imagesDir, 'products');
fs.mkdirSync(productsImagesDir, { recursive: true });

app.use('/images', express.static(imagesDir));
app.use('/products', express.static(productsImagesDir));

app.get('/', (req, res) => {
  res.json({ message: 'Lop Paint API is running' });
});

app.use('/api/products', productRoutes);
app.use('/api/colors', colorRoutes);
app.use('/api/users', userRoutes);app.use('/api/orders', orderRoutes);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas - lop_paint_app');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  });