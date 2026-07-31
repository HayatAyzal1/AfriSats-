-- VerifiedTrade Database Schema
-- ================================

-- Cooperatives / exporters selling on the marketplace
CREATE TABLE cooperatives (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  country VARCHAR(100) NOT NULL,
  product_category VARCHAR(100) NOT NULL, -- e.g. 'coffee', 'cocoa', 'shea', 'textiles'
  contact_email VARCHAR(255),
  wallet_address VARCHAR(255), -- their testnet address for receiving payment/reference
  reputation_score NUMERIC(5,2) DEFAULT 0, -- computed from verified batch history, feeds the financing feature
  created_at TIMESTAMP DEFAULT NOW()
);

-- International buyers browsing/purchasing listings
CREATE TABLE buyers (
  id SERIAL PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  country VARCHAR(100) NOT NULL,
  contact_email VARCHAR(255),
  subscription_tier VARCHAR(50) DEFAULT 'free', -- 'free' | 'premium' -- premium = paid analytics tier
  created_at TIMESTAMP DEFAULT NOW()
);

-- A batch = one shipment/lot of goods moving through the supply chain
CREATE TABLE batches (
  id SERIAL PRIMARY KEY,
  cooperative_id INTEGER REFERENCES cooperatives(id) NOT NULL,
  batch_code VARCHAR(100) NOT NULL, -- e.g. "BATCH-204"
  product_category VARCHAR(100) NOT NULL,
  quantity_kg NUMERIC(10,2),
  description TEXT,
  status VARCHAR(50) DEFAULT 'in_progress', -- 'in_progress' | 'listed' | 'sold'
  provenance_score NUMERIC(5,2) DEFAULT 0, -- computed: how many stages verified, consistency, etc.
  created_at TIMESTAMP DEFAULT NOW()
);

-- Each verification stage in a batch's lifecycle (harvest -> processing -> export)
-- This is the core trust primitive: every stage gets hashed + timestamped on Bitcoin.
CREATE TABLE verification_stages (
  id SERIAL PRIMARY KEY,
  batch_id INTEGER REFERENCES batches(id) NOT NULL,
  stage_name VARCHAR(100) NOT NULL, -- 'harvest' | 'processing' | 'export' | custom
  stage_data JSONB NOT NULL, -- the actual record being timestamped (photos refs, notes, location, etc.)
  record_hash VARCHAR(64) NOT NULL, -- sha256 hex of stage_data
  btc_txid VARCHAR(64), -- the testnet transaction id once broadcast
  btc_tx_status VARCHAR(50) DEFAULT 'pending', -- 'pending' | 'broadcast' | 'confirmed' | 'failed'
  confirmed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(batch_id, stage_name)
);

-- Marketplace listings (a batch made available for purchase)
CREATE TABLE listings (
  id SERIAL PRIMARY KEY,
  batch_id INTEGER REFERENCES batches(id) NOT NULL UNIQUE,
  price_usd NUMERIC(12,2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Completed transactions between buyer and cooperative
-- This is where your take-rate (3-5%) and verification fee get recorded.
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) NOT NULL,
  buyer_id INTEGER REFERENCES buyers(id) NOT NULL,
  sale_price_usd NUMERIC(12,2) NOT NULL,
  platform_fee_usd NUMERIC(12,2) NOT NULL, -- the take-rate revenue
  verification_fee_usd NUMERIC(12,2) NOT NULL, -- the per-batch verification fee revenue
  status VARCHAR(50) DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Financing referrals: when a cooperative's verified history is used
-- to unlock trade financing from a partner lender. This is your
-- highest-margin revenue layer (referral fee / revenue share).
CREATE TABLE financing_referrals (
  id SERIAL PRIMARY KEY,
  cooperative_id INTEGER REFERENCES cooperatives(id) NOT NULL,
  lender_partner VARCHAR(255) NOT NULL,
  financed_amount_usd NUMERIC(12,2) NOT NULL,
  referral_fee_usd NUMERIC(12,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending' | 'approved' | 'disbursed'
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_batches_cooperative ON batches(cooperative_id);
CREATE INDEX idx_stages_batch ON verification_stages(batch_id);
CREATE INDEX idx_listings_active ON listings(is_active);
