const express = require('express');
const { getKeys, toCSV, toSQL, normaliseInput } = require('../utils');

const router = express.Router();

// ── POST /api/convert/csv ────────────────────────────────────
// Body: { "data": [...] }
// Returns: plain text CSV
router.post('/csv', (req, res) => {
  try {
    const { data } = req.body;
    if (data === undefined) {
      return res.status(400).json({ error: 'Missing "data" field in request body.' });
    }

    const rows  = normaliseInput(data);
    const keys  = getKeys(rows);
    const csv   = toCSV(rows, keys);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="output.csv"');
    res.send(csv);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── POST /api/convert/sql ────────────────────────────────────
// Body: { "data": [...], "tableName": "my_table" }
// Returns: plain text SQL
router.post('/sql', (req, res) => {
  try {
    const { data, tableName = 'my_table' } = req.body;
    if (data === undefined) {
      return res.status(400).json({ error: 'Missing "data" field in request body.' });
    }

    const rows = normaliseInput(data);
    const keys = getKeys(rows);
    const sql  = toSQL(rows, keys, tableName);

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', 'attachment; filename="output.sql"');
    res.send(sql);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── POST /api/convert/both ───────────────────────────────────
// Body: { "data": [...], "tableName": "my_table" }
// Returns: JSON { csv: "...", sql: "...", meta: { rows, cols, keys } }
router.post('/both', (req, res) => {
  try {
    const { data, tableName = 'my_table' } = req.body;
    if (data === undefined) {
      return res.status(400).json({ error: 'Missing "data" field in request body.' });
    }

    const rows = normaliseInput(data);
    const keys = getKeys(rows);

    res.json({
      csv: toCSV(rows, keys),
      sql: toSQL(rows, keys, tableName),
      meta: {
        rows:    rows.length,
        columns: keys.length,
        keys,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
