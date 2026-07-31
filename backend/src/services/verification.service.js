/**
 * Verification Service
 * ---------------------
 * Looks up a broadcast transaction on Blockstream's public testnet
 * explorer API (free, no API key needed) to confirm:
 *   1. The transaction actually exists and is confirmed
 *   2. The OP_RETURN data inside it matches the hash we expect
 *
 * This is what makes the whole system trustless — anyone, including
 * a skeptical buyer or a financing partner, can independently re-run
 * this check without trusting VerifiedTrade's database at all.
 */

const BLOCKSTREAM_TESTNET_API = 'https://blockstream.info/testnet/api';

async function fetchTx(txid) {
  const res = await fetch(`${BLOCKSTREAM_TESTNET_API}/tx/${txid}`);
  if (!res.ok) {
    throw new Error(`Transaction not found or not yet broadcast: ${txid}`);
  }
  return res.json();
}

/**
 * Extract the OP_RETURN hex data from a transaction's outputs.
 */
function extractOpReturnData(tx) {
  for (const vout of tx.vout) {
    if (vout.scriptpubkey_type === 'op_return') {
      // scriptpubkey_asm looks like: "OP_RETURN OP_PUSHBYTES_32 <hex>"
      const parts = vout.scriptpubkey_asm.split(' ');
      const hex = parts[parts.length - 1];
      return hex;
    }
  }
  return null;
}

/**
 * Full verification: given a txid and the expected hash, confirm
 * on-chain that they match, and report confirmation status.
 */
async function verifyOnChain(txid, expectedHashHex) {
  const tx = await fetchTx(txid);
  const onChainHash = extractOpReturnData(tx);

  const hashMatches = onChainHash === expectedHashHex;
  const confirmed = Boolean(tx.status && tx.status.confirmed);

  return {
    txid,
    confirmed,
    blockHeight: tx.status?.block_height || null,
    blockTime: tx.status?.block_time || null,
    onChainHash,
    expectedHashHex,
    hashMatches,
    verified: confirmed && hashMatches,
  };
}

module.exports = {
  fetchTx,
  extractOpReturnData,
  verifyOnChain,
};
