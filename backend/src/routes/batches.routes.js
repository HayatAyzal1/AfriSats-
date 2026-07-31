const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const timestampService = require('../services/timestamp.service');
const verificationService = require('../services/verification.service');
const provenanceService = require('../services/provenance.service');

// Create a new batch for a cooperative
router.post('/', async (req, res) => {
  try {
    const { cooperative_id, batch_code, product_category, quantity_kg, description } = req.body;
    const result = await pool.query(
      `INSERT INTO batches (cooperative_id, batch_code, product_category, quantity_kg, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [cooperative_id, batch_code, product_category, quantity_kg, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a verification stage to a batch: hash the stage data and prepare
// (or in demo mode, simulate) the Bitcoin timestamp transaction.
router.post('/:batchId/stages', async (req, res) => {
  try {
    const { batchId } = req.params;
    const { stage_name, stage_data } = req.body;

    const recordHash = timestampService.hashRecord(stage_data);

    const result = await pool.query(
      `INSERT INTO verification_stages (batch_id, stage_name, stage_data, record_hash, btc_tx_status)
       VALUES ($1, $2, $3, $4, 'pending') RETURNING *`,
      [batchId, stage_name, stage_data, recordHash]
    );

    res.status(201).json({
      stage: result.rows[0],
      message: 'Stage recorded. Call /stages/:id/broadcast to timestamp it on Bitcoin testnet.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Broadcast a stage's hash to Bitcoin testnet via OP_RETURN.
// NOTE: requires a funded testnet UTXO — see README for faucet setup.
router.post('/stages/:stageId/broadcast', async (req, res) => {
  try {
    const { stageId } = req.params;
    const { utxo, privateKeyWIF, changeAddress } = req.body;

    const stageResult = await pool.query('SELECT * FROM verification_stages WHERE id = $1', [stageId]);
    const stage = stageResult.rows[0];
    if (!stage) return res.status(404).json({ error: 'Stage not found' });

    const bitcoin = require('bitcoinjs-lib');
    const ECPairFactory = require('ecpair').default;
    const ecc = require('tiny-secp256k1');
    const ECPair = ECPairFactory(ecc);
    const keyPair = ECPair.fromWIF(privateKeyWIF, bitcoin.networks.testnet);

    const { txHex, txid } = timestampService.buildOpReturnTx({
      hashHex: stage.record_hash,
      utxo,
      keyPair,
      changeAddress,
    });

    // Broadcast via Blockstream testnet API
    const broadcastRes = await fetch('https://blockstream.info/testnet/api/tx', {
      method: 'POST',
      body: txHex,
    });

    if (!broadcastRes.ok) {
      const errText = await broadcastRes.text();
      throw new Error(`Broadcast failed: ${errText}`);
    }

    await pool.query(
      `UPDATE verification_stages SET btc_txid = $1, btc_tx_status = 'broadcast' WHERE id = $2`,
      [txid, stageId]
    );

    res.json({ txid, status: 'broadcast', explorerUrl: `https://blockstream.info/testnet/tx/${txid}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verify a stage on-chain, and update its confirmed status + recompute
// the batch's provenance score.
router.get('/stages/:stageId/verify', async (req, res) => {
  try {
    const { stageId } = req.params;
    const stageResult = await pool.query('SELECT * FROM verification_stages WHERE id = $1', [stageId]);
    const stage = stageResult.rows[0];
    if (!stage) return res.status(404).json({ error: 'Stage not found' });
    if (!stage.btc_txid) return res.status(400).json({ error: 'Stage has not been broadcast yet' });

    const verification = await verificationService.verifyOnChain(stage.btc_txid, stage.record_hash);

    if (verification.verified) {
      await pool.query(
        `UPDATE verification_stages SET btc_tx_status = 'confirmed', confirmed_at = NOW() WHERE id = $1`,
        [stageId]
      );
      await recomputeBatchProvenance(stage.batch_id);
    }

    res.json(verification);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a batch with its full verification trail (used by the buyer-facing detail page)
router.get('/:batchId', async (req, res) => {
  try {
    const { batchId } = req.params;
    const batchResult = await pool.query('SELECT * FROM batches WHERE id = $1', [batchId]);
    const stagesResult = await pool.query(
      'SELECT * FROM verification_stages WHERE batch_id = $1 ORDER BY created_at ASC',
      [batchId]
    );
    if (!batchResult.rows[0]) return res.status(404).json({ error: 'Batch not found' });

    res.json({ batch: batchResult.rows[0], stages: stagesResult.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function recomputeBatchProvenance(batchId) {
  const stagesResult = await pool.query('SELECT * FROM verification_stages WHERE batch_id = $1', [batchId]);
  const score = provenanceService.computeBatchProvenanceScore(stagesResult.rows);
  await pool.query('UPDATE batches SET provenance_score = $1 WHERE id = $2', [score, batchId]);
  return score;
}

module.exports = router;
