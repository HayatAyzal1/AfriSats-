import { useEffect, useState } from 'react';
import { api } from '../api';
import ProvenanceBadge from '../components/ProvenanceBadge';

const STAGE_LABELS = {
  harvest: 'Harvest',
  processing: 'Processing',
  export: 'Export',
};

function StatusPill({ status }) {
  const map = {
    confirmed: { text: 'Confirmed on-chain', color: 'bg-manifest-blue text-paper' },
    broadcast: { text: 'Broadcast, awaiting confirmation', color: 'bg-ochre text-ink' },
    pending: { text: 'Not yet timestamped', color: 'bg-neutral-300 text-ink' },
  };
  const s = map[status] || map.pending;
  return (
    <span className={`font-mono text-[11px] px-2 py-0.5 rounded-full ${s.color}`}>
      {s.text}
    </span>
  );
}

export default function BatchDetail({ listing, onBack, onPurchase }) {
  const [batch, setBatch] = useState(null);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseResult, setPurchaseResult] = useState(null);

  useEffect(() => {
    api.getBatch(listing.batch_id).then((data) => {
      setBatch(data.batch);
      setStages(data.stages);
      setLoading(false);
    });
  }, [listing.batch_id]);

  const handlePurchase = async () => {
    setPurchasing(true);
    try {
      const result = await api.purchaseListing(listing.id, 1); // demo buyer id
      setPurchaseResult(result);
    } catch (e) {
      alert(e.message);
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) return <p className="text-paper/60 font-mono p-12">Loading manifest...</p>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <button
        onClick={onBack}
        className="font-mono text-xs text-paper/50 hover:text-paper mb-8 flex items-center gap-1"
      >
        ← Back to marketplace
      </button>

      <div className="bg-paper rounded-sm p-8 mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="font-mono text-xs text-manifest-blue/70 tracking-wider">
              {listing.batch_code}
            </p>
            <h1 className="font-display text-4xl text-ink mt-1 capitalize">
              {listing.product_category}
            </h1>
            <p className="text-ink/60 mt-2">
              {listing.cooperative_name} · {listing.cooperative_country}
            </p>
          </div>
          <ProvenanceBadge score={listing.provenance_score} />
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-ink/10 text-sm">
          <div>
            <p className="text-ink/50 font-mono text-xs uppercase">Quantity</p>
            <p className="text-ink font-medium">{parseFloat(listing.quantity_kg).toLocaleString()} kg</p>
          </div>
          <div>
            <p className="text-ink/50 font-mono text-xs uppercase">Price</p>
            <p className="text-ink font-medium">${parseFloat(listing.price_usd).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-ink/50 font-mono text-xs uppercase">Cooperative reputation</p>
            <p className="text-ink font-medium">{parseFloat(listing.reputation_score).toFixed(0)}/100</p>
          </div>
        </div>
      </div>

      <h2 className="font-display text-2xl text-paper mb-4">Chain of custody</h2>
      <div className="space-y-3 mb-10">
        {['harvest', 'processing', 'export'].map((stageName) => {
          const stage = stages.find((s) => s.stage_name === stageName);
          return (
            <div
              key={stageName}
              className={`border rounded-sm p-5 ${stage ? 'border-paper/20 bg-ink-light' : 'border-dashed border-paper/10'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-lg text-paper">{STAGE_LABELS[stageName]}</h3>
                {stage ? (
                  <StatusPill status={stage.btc_tx_status} />
                ) : (
                  <span className="font-mono text-[11px] text-paper/30">Not recorded</span>
                )}
              </div>

              {stage && (
                <div className="font-mono text-xs text-paper/50 space-y-1">
                  <p>hash: {stage.record_hash.slice(0, 24)}...</p>
                  {stage.btc_txid && (
                    <p>
                      txid:{' '}
                      <a
                        href={`https://blockstream.info/testnet/tx/${stage.btc_txid}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-ochre hover:underline"
                      >
                        {stage.btc_txid.slice(0, 24)}...
                      </a>
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!purchaseResult ? (
        <button
          onClick={handlePurchase}
          disabled={purchasing}
          className="w-full bg-stamp-red text-paper font-display text-xl py-4 rounded-sm hover:bg-stamp-red/90 transition disabled:opacity-50"
        >
          {purchasing ? 'Processing...' : `Purchase for $${parseFloat(listing.price_usd).toLocaleString()}`}
        </button>
      ) : (
        <div className="bg-paper rounded-sm p-6">
          <p className="font-display text-xl text-ink mb-3">Purchase complete</p>
          <div className="font-mono text-sm text-ink/70 space-y-1">
            <p>Sale price: ${purchaseResult.revenueBreakdown.salePrice.toLocaleString()}</p>
            <p>Platform fee (4%): ${purchaseResult.revenueBreakdown.platformFee}</p>
            <p>Verification fee: ${purchaseResult.revenueBreakdown.verificationFee}</p>
            <p className="text-manifest-blue font-medium pt-2 border-t border-ink/10 mt-2">
              Cooperative receives: ${purchaseResult.revenueBreakdown.cooperativeReceives.toLocaleString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
