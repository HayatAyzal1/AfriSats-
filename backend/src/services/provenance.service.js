/**
 * Provenance Score
 * -----------------
 * This is the feature that differentiates VerifiedTrade from a plain
 * "verified: true/false" badge. It gives buyers (and eventually
 * financing partners) a real signal to filter and trust, based on:
 *
 *   1. Coverage: how many of the expected stages were actually verified
 *      (harvest -> processing -> export = 3 possible stages)
 *   2. Confirmation: are the on-chain timestamps actually confirmed,
 *      not just broadcast-and-pending
 *   3. Timing consistency: did stages happen in a sane order/timeframe
 *      (e.g. "export" timestamped before "harvest" is a red flag)
 *
 * The score feeds two things: the buyer-facing badge/filter, and later,
 * the financing referral logic (a lender wants to see a track record
 * of consistently high-scoring batches before extending credit).
 */

const EXPECTED_STAGES = ['harvest', 'processing', 'export'];

function computeBatchProvenanceScore(stages) {
  if (!stages || stages.length === 0) return 0;

  const confirmedStages = stages.filter(s => s.btc_tx_status === 'confirmed');
  const coverageRatio = confirmedStages.length / EXPECTED_STAGES.length;

  // Timing consistency check: each stage's created_at should be in
  // logical order (harvest earliest, export latest)
  let consistencyPenalty = 0;
  const orderedByExpectation = EXPECTED_STAGES
    .map(name => stages.find(s => s.stage_name === name))
    .filter(Boolean);

  for (let i = 1; i < orderedByExpectation.length; i++) {
    const prev = new Date(orderedByExpectation[i - 1].created_at);
    const curr = new Date(orderedByExpectation[i].created_at);
    if (curr < prev) {
      consistencyPenalty += 0.15; // out-of-order stages hurt the score
    }
  }

  const rawScore = coverageRatio * 100 - consistencyPenalty * 100;
  return Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100));
}

/**
 * A cooperative's overall reputation is the average provenance score
 * across all their batches, weighted slightly toward more recent batches
 * (recent good behavior matters more than a good batch from a year ago).
 */
function computeCooperativeReputation(batchScores) {
  if (!batchScores || batchScores.length === 0) return 0;

  let weightedSum = 0;
  let weightTotal = 0;

  // Most recent batch gets weight 1.0, second most recent 0.9, etc.
  // (assumes batchScores is passed newest-first)
  batchScores.forEach((score, index) => {
    const weight = Math.max(0.3, 1 - index * 0.1);
    weightedSum += score * weight;
    weightTotal += weight;
  });

  return Math.round((weightedSum / weightTotal) * 100) / 100;
}

module.exports = {
  EXPECTED_STAGES,
  computeBatchProvenanceScore,
  computeCooperativeReputation,
};
