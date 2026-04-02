const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

require('dotenv').config();

const { pool, initDatabase } = require('../db');
const { 
  addRecord, getRecords, updateRecord, deleteRecord,
  calcStats, calcPivot, checkReminder, confirmMaintenance 
} = require('./records');
const { recognizeReceipt } = require('./ocr');

const app = express();
app.use(express.json({ limit: '10mb' }));

const upload = multer({ dest: '/tmp/uploads/' });

fs.mkdirSync('/tmp/uploads/', { recursive: true });

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.get('/api/records', async (req, res) => {
  try {
    const vehicle = req.query.vehicle || 'all';
    const data = await getRecords(vehicle);
    const stats = calcStats(data.records);
    const pivot = calcPivot(data.records);
    
    res.json({
      success: true,
      records: data.records,
      stats,
      pivot,
      vehicles: data.vehicles
    });
  } catch (e) {
    console.error('Get records error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/records', async (req, res) => {
  try {
    const result = await addRecord(req.body);
    const reminder = await checkReminder(
      parseFloat(req.body.mileage),
      req.body.vehicle
    );
    
    res.json({
      success: true,
      ...result,
      reminder
    });
  } catch (e) {
    console.error('Add record error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.put('/api/records/:id', async (req, res) => {
  try {
    const success = await updateRecord(req.params.id, req.body);
    res.json({ success });
  } catch (e) {
    console.error('Update record error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.delete('/api/records/:id', async (req, res) => {
  try {
    const success = await deleteRecord(req.params.id);
    res.json({ success });
  } catch (e) {
    console.error('Delete record error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/ocr', async (req, res) => {
  try {
    const result = await recognizeReceipt(req.body.image);
    res.json(result);
  } catch (e) {
    console.error('OCR error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }
    
    const fileId = uuidv4();
    const ext = path.extname(req.file.originalname) || '.jpg';
    const newName = `${fileId}${ext}`;
    const newPath = path.join('/tmp/uploads/', newName);
    
    fs.renameSync(req.file.path, newPath);
    
    const url = `/api/uploads/${newName}`;
    
    res.json({ success: true, url, fileId });
  } catch (e) {
    console.error('Upload error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/uploads/:filename', (req, res) => {
  const filePath = path.join('/tmp/uploads/', req.params.filename);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).json({ success: false, error: 'File not found' });
  }
});

app.post('/api/maintenance/confirm', async (req, res) => {
  try {
    const success = await confirmMaintenance(req.body.vehicle);
    res.json({ success });
  } catch (e) {
    console.error('Maintenance confirm error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (e) {
    res.status(500).json({ status: 'error', database: 'disconnected', error: e.message });
  }
});

if (process.env.NODE_ENV !== 'production') {
  app.use(express.static('public'));
}

initDatabase().catch(console.error);

module.exports = app;
