const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM medications WHERE active = TRUE ORDER BY name');
    res.json(rows);
  } catch (error) {
    console.error('Get medications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM medications WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Medication not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Get medication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, description, dosage, price, stock, requires_prescription } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO medications (name, description, dosage, price, stock, requires_prescription) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description, dosage, price, stock, requires_prescription]
    );
    
    res.status(201).json({ message: 'Medication created successfully', id: result.insertId });
  } catch (error) {
    console.error('Create medication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, description, dosage, price, stock, requires_prescription, active } = req.body;
    
    await pool.execute(
      'UPDATE medications SET name = ?, description = ?, dosage = ?, price = ?, stock = ?, requires_prescription = ?, active = ? WHERE id = ?',
      [name, description, dosage, price, stock, requires_prescription, active, req.params.id]
    );
    
    res.json({ message: 'Medication updated successfully' });
  } catch (error) {
    console.error('Update medication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await pool.execute('UPDATE medications SET active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ message: 'Medication deleted successfully' });
  } catch (error) {
    console.error('Delete medication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
