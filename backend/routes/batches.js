const express = require('express');
const router = express.Router();
const Batch = require('../models/Batch');
const StudentData = require('../models/StudentData');
const multer = require('multer');
const XLSX = require('xlsx');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Only Excel files are allowed'), false);
    }
  }
});

// Create a new batch - POST /api/batch
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Batch name is required' });
    }

    const batch = new Batch({
      name
    });

    await batch.save();
    res.status(201).json(batch);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Batch name already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Get all batches
router.get('/', async (req, res) => {
  try {
    const batches = await Batch.find().select('name description createdAt');
    res.json(batches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a specific batch with students
router.get('/:id', async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    
    // Get student data for this batch
    const studentData = await StudentData.findOne({ batchId: req.params.id });
    
    res.json({
      batch,
      studentData: studentData ? studentData.data : []
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student data for a batch - GET /api/batch/:id/data
router.get('/:id/data', async (req, res) => {
  try {
    const studentData = await StudentData.findOne({ batchId: req.params.id });
    
    if (!studentData) {
      return res.status(404).json({ error: 'No data found for this batch' });
    }
    
    res.json(studentData.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload Excel file and parse students - POST /api/batch/:id/upload
router.post('/:id/upload', upload.single('excelFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    // Parse Excel file
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    // Check if data already exists for this batch and overwrite it
    const existingData = await StudentData.findOne({ batchId: req.params.id });
    
    if (existingData) {
      // Overwrite existing data
      existingData.data = jsonData;
      await existingData.save();
      console.log('✅ Existing batch data overwritten successfully');
    } else {
      // Create new data entry
      const studentData = new StudentData({
        batchId: req.params.id,
        data: jsonData
      });
      await studentData.save();
      console.log('✅ New batch data created successfully');
    }

    res.json({ 
      message: 'File uploaded and processed successfully',
      success: true,
      parsedData: jsonData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
