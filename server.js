require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'paron-tech-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // HTTP için false, HTTPS için true
    maxAge: 24 * 60 * 60 * 1000 // 24 saat
  }
}));

// Static files - HTML, CSS, JS dosyalarını serve et
app.use(express.static(__dirname));

// MongoDB Bağlantısı
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB başarıyla bağlandı!');
    console.log('📊 Veritabanı: Cluster0');
  })
  .catch((error) => {
    console.error('❌ MongoDB bağlantı hatası:', error.message);
    console.log('🔧 Lütfen .env dosyasındaki MONGODB_URI değişkenini kontrol edin');
  });

// MongoDB bağlantı durumu izleme
mongoose.connection.on('connected', () => {
  console.log('🔗 MongoDB bağlantısı kuruldu');
});

mongoose.connection.on('error', (err) => {
  console.error('🚨 MongoDB bağlantı hatası:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🔌 MongoDB bağlantısı kesildi');
});

// Routes
// Ana sayfa
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Diğer HTML sayfaları
app.get('/:page.html', (req, res) => {
  const page = req.params.page;
  const filePath = path.join(__dirname, `${page}.html`);
  
  // Dosya var mı kontrol et
  const fs = require('fs');
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).sendFile(path.join(__dirname, '404.html'));
  }
});

// API Routes
app.use('/api', require('./routes/api'));
app.use('/auth', require('./routes/auth').router);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Sayfa bulunamadı'
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Sunucu hatası:', error);
  res.status(500).json({
    success: false,
    message: 'Sunucu hatası',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
  });
});

// Sunucuyu başlat
app.listen(PORT, () => {
  console.log('🚀 Paron Teknoloji Web Sunucusu Başlatıldı!');
  console.log(`📍 Adres: http://localhost:${PORT}`);
  console.log(`🌍 Ortam: ${process.env.NODE_ENV || 'development'}`);
  console.log('📋 Mevcut Sayfalar:');
  console.log('   • Ana Sayfa: http://localhost:' + PORT);
  console.log('   • İletişim: http://localhost:' + PORT + '/iletisim.html');
  console.log('   • Hizmetler: http://localhost:' + PORT + '/hizmetler.html');
  console.log('   • API: http://localhost:' + PORT + '/api/applications');
});