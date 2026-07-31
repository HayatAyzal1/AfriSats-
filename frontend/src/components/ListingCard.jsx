import ProvenanceBadge from './ProvenanceBadge';

export default function ListingCard({ listing, onView }) {
  const isFullyVerified = parseFloat(listing.provenance_score) >= 90;

  return (
    <div
      onClick={() => onView(listing)}
      className="relative bg-paper rounded-sm p-6 cursor-pointer border border-ink/10 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 overflow-hidden"
    >
      {isFullyVerified && <div className="verify-stamp">Verified · Bitcoin</div>}

      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-mono text-xs text-manifest-blue/70 tracking-wider">
            {listing.batch_code}
          </p>
          <h3 className="font-display text-2xl text-ink mt-0.5 capitalize">
            {listing.product_category}
          </h3>
        </div>
      </div>

      <div className="space-y-1.5 text-sm text-ink/70 mb-4">
        <p>{listing.cooperative_name} · {listing.cooperative_country}</p>
        <p>{parseFloat(listing.quantity_kg).toLocaleString()} kg</p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-ink/10">
        <ProvenanceBadge score={listing.provenance_score} />
        <p className="font-display text-xl text-ink">
          ${parseFloat(listing.price_usd).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
