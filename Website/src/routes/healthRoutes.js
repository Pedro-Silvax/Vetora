const express = require('express');
const { pool } = require('../config/database');

const router = express.Router();

// Permite à app e aos cacifos confirmarem que a API e a base de dados estão acessíveis
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS serverTime');
    res.json({ api: 'ok', database: 'ok', serverTime: rows[0].serverTime });
  } catch (error) {
    res.status(503).json({ api: 'ok', database: 'erro', message: error.message });
  }
});

module.exports = router;
