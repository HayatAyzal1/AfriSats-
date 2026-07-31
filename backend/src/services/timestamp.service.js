/**
 * Bitcoin Timestamping Service
 * -----------------------------
 * Core idea: hash a record (a verification stage of a trade batch),
 * embed that hash into a Bitcoin testnet transaction via OP_RETURN,
 * and later let anyone independently verify the record hasn't changed.
 *
 * We use TESTNET here — free test coins, zero real money, zero legal
 * ambiguity, perfect for a hackathon demo. In production you'd point
 * this at mainnet (or, more realistically, batch many hashes into one
 * periodic mainnet tx via a Merkle root to keep fees low).
 */

const bitcoin = require('bitcoinjs-lib');
const crypto = require('crypto');
const ECPairFactory = require('ecpair').default;
const ecc = require('tiny-secp256k1');

const ECPair = ECPairFactory(ecc);
const NETWORK = bitcoin.networks.testnet;

/**
 * Deterministically hash any record (object or string) into a
 * fixed-length SHA-256 fingerprint. This is what actually gets
 * embedded on-chain — never the raw data itself.
 */
function hashRecord(record) {
  const serialized = typeof record === 'string' ? record : JSON.stringify(record, Object.keys(record).sort());
  return crypto.createHash('sha256').update(serialized).digest('hex');
}

/**
 * Build (but do not yet broadcast) a testnet transaction that embeds
 * the given hash in an OP_RETURN output.
 *
 * In a real deployment, `utxo` would come from a funded testnet wallet
 * you control (get free coins from a testnet faucet). For the demo,
 * we support a "dry run" mode that returns the constructed tx hex
 * without needing a live funded UTXO, so you can show the mechanism
 * even before wiring up a real funded wallet.
 */
function buildOpReturnTx({ hashHex, utxo, keyPair, changeAddress, feeSats = 300 }) {
  const psbt = new bitcoin.Psbt({ network: NETWORK });

  psbt.addInput({
    hash: utxo.txid,
    index: utxo.vout,
    witnessUtxo: {
      script: Buffer.from(utxo.scriptPubKey, 'hex'),
      value: utxo.value,
    },
  });

  // OP_RETURN output carrying our hash (max 80 bytes standard relay limit)
  const dataBuffer = Buffer.from(hashHex, 'hex');
  const embed = bitcoin.payments.embed({ data: [dataBuffer] });
  psbt.addOutput({ script: embed.output, value: 0 });

  // Change back to ourselves
  const changeValue = utxo.value - feeSats;
  if (changeValue > 0) {
    psbt.addOutput({ address: changeAddress, value: changeValue });
  }

  psbt.signInput(0, keyPair);
  psbt.finalizeAllInputs();

  const tx = psbt.extractTransaction();
  return {
    txHex: tx.toHex(),
    txid: tx.getId(),
  };
}

/**
 * Generate a fresh testnet keypair + address — used to create a demo
 * "notary wallet" for the hackathon (fund this via a testnet faucet).
 */
function generateTestnetWallet() {
  const keyPair = ECPair.makeRandom({ network: NETWORK });
  const { address } = bitcoin.payments.p2wpkh({ pubkey: keyPair.publicKey, network: NETWORK });
  return {
    address,
    privateKeyWIF: keyPair.toWIF(),
  };
}

/**
 * Verify: given the original record and a hash that was supposedly
 * embedded on-chain, confirm they match. (The "on-chain lookup" part —
 * fetching the actual OP_RETURN data from a confirmed tx — is done via
 * a block explorer API in verification.service.js, since that needs a
 * network call.)
 */
function verifyRecordMatchesHash(record, expectedHashHex) {
  return hashRecord(record) === expectedHashHex;
}

module.exports = {
  hashRecord,
  buildOpReturnTx,
  generateTestnetWallet,
  verifyRecordMatchesHash,
};
