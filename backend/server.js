// 3-ISHTIROKCHI: BACKEND - asosiy server
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

// API yo'llari
app.use('/api/auth', require('./routes/auth'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api', require('./routes/books'));

// Frontend fayllarini ham shu server beradi
app.use(express.static(path.join(__dirname, '../frontend')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server ishga tushdi: http://localhost:' + PORT);
});
