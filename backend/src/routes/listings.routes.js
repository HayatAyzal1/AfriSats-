const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

const PLATFORM_TAKE_RATE = 0.04; // 4% marketplace commission
const VERIFICATION_FEE_USD = 3; // flat per-batch verification fee

// List a batch for sale
router.post('/', async (req, res) => {
  try {
    const { batch_id, price_usd } = req.body;
    const result = await pool.query(
      `INSERT INTO listings (batch_id, price_usd) VALUES ($1, $2) RETURNING *`,
      [batch_id, price_usd]
    );
    await pool.query(`UPDATE batches SET status = 'listed' WHERE id = $1`, [batch_id]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Browse marketplace — supports filtering by minimum provenance score,
// which is the core differentiator buyers actually care about.
router.get('/', async (req, res) => {
  try {
    const { min_provenance_score, product_category } = req.query;

    let query = `
      SELECT l.*, b.batch_code, b.product_category, b.quantity_kg, b.provenance_score,
             c.name AS cooperative_name, c.country AS cooperative_country, c.reputation_score
      FROM listings l
      JOIN batches b ON l.batch_id = b.id
      JOIN cooperatives c ON b.cooperative_id = c.id
      WHERE l.is_active = true
    `;
    const params = [];

    if (min_provenance_score) {
      params.push(min_provenance_score);
      query += ` AND b.provenance_score >= $${params.length}`;
    }
    if (product_category) {
      params.push(product_category);
      query += ` AND b.product_category = $${params.length}`;
    }

    query += ' ORDER BY b.provenance_score DESC, l.created_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Complete a purchase — this is where take-rate + verification fee
// revenue actually gets recorded.
router.post('/:listingId/purchase', async (req, res) => {
  try {
    const { listingId } = req.params;
    const { buyer_id } = req.body;

    const listingResult = await pool.query('SELECT * FROM listings WHERE id = $1', [listingId]);
    const listing = listingResult.rows[0];
    if (!listing || !listing.is_active) {
      return res.status(400).json({ error: 'Listing not available' });
    }

    const salePrice = parseFloat(listing.price_usd);
    const platformFee = Math.round(salePrice * PLATFORM_TAKE_RATE * 100) / 100;
    const verificationFee = VERIFICATION_FEE_USD;

    const txResult = await pool.query(
      `INSERT INTO transactions (listing_id, buyer_id, sale_price_usd, platform_fee_usd, verification_fee_usd)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [listingId, buyer_id, salePrice, platformFee, verificationFee]
    );

    await pool.query('UPDATE listings SET is_active = false WHERE id = $1', [listingId]);
    await pool.query(
      `UPDATE batches SET status = 'sold' WHERE id = (SELECT batch_id FROM listings WHERE id = $1)`,
      [listingId]
    );

    res.status(201).json({
      transaction: txResult.rows[0],
      revenueBreakdown: {
        salePrice,
        platformFee,
        verificationFee,
        totalPlatformRevenue: platformFee + verificationFee,
        cooperativeReceives: salePrice - platformFee,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
