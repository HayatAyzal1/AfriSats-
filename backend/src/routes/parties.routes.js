const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const provenanceService = require('../services/provenance.service');

// Register a cooperative
router.post('/cooperatives', async (req, res) => {
  try {
    const { name, country, product_category, contact_email, wallet_address } = req.body;
    const result = await pool.query(
      `INSERT INTO cooperatives (name, country, product_category, contact_email, wallet_address)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, country, product_category, contact_email, wallet_address]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a cooperative's profile + reputation, recomputed from batch history.
// This is the endpoint a financing partner would call for underwriting.
router.get('/cooperatives/:id/reputation', async (req, res) => {
  try {
    const { id } = req.params;
    const batchesResult = await pool.query(
      `SELECT provenance_score FROM batches WHERE cooperative_id = $1 ORDER BY created_at DESC`,
      [id]
    );
    const scores = batchesResult.rows.map(r => parseFloat(r.provenance_score));
    const reputation = provenanceService.computeCooperativeReputation(scores);

    await pool.query('UPDATE cooperatives SET reputation_score = $1 WHERE id = $2', [reputation, id]);

    res.json({
      cooperative_id: id,
      reputation_score: reputation,
      batch_count: scores.length,
      financing_eligible: reputation >= 70 && scores.length >= 3, // simple threshold demo rule
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Register a buyer
router.post('/buyers', async (req, res) => {
  try {
    const { company_name, country, contact_email, subscription_tier } = req.body;
    const result = await pool.query(
      `INSERT INTO buyers (company_name, country, contact_email, subscription_tier)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [company_name, country, contact_email, subscription_tier || 'free']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
