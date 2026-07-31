const express = require('express');
const cors = require('cors');
require('dotenv').config();

const batchesRoutes = require('./routes/batches.routes');
const listingsRoutes = require('./routes/listings.routes');
const partiesRoutes = require('./routes/parties.routes');
const timestampService = require('./services/timestamp.service');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/batches', batchesRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api', partiesRoutes);

// Utility endpoint: generate a fresh testnet wallet for the demo notary
// wallet (fund it via a faucet, then use its WIF for broadcasting).
app.get('/api/dev/new-testnet-wallet', (req, res) => {
  res.json(timestampService.generateTestnetWallet());
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`VerifiedTrade API running on port ${PORT}`));
