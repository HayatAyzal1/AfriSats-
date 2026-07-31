import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import PaymentModal from '../components/PaymentModal';
import AuthModal from '../components/AuthModal';

function formatSats(n) {
  return new Intl.NumberFormat().format(n);
}

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [order, setOrder] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [paid, setPaid] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getProduct(id)
      .then(setProduct)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleBuy = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setBuying(true);
    setError('');
    try {
      const result = await api.createOrder(id);
      setOrder(result.order);
      setShowPayment(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBuying(false);
    }
  };

  const handlePaid = () => {
    setPaid(true);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 pt-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-afri-surface rounded w-1/3" />
          <div className="h-64 bg-afri-surface rounded-xl" />
          <div className="h-6 bg-afri-surface rounded w-2/3" />
          <div className="h-4 bg-afri-surface rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-6 pt-12 text-center">
        <div className="text-4xl mb-4 opacity-30">🔍</div>
        <h2 className="text-2xl font-display font-bold text-afri-text mb-2">Product not found</h2>
        <Link to="/marketplace" className="text-afri-orange hover:text-afri-amber transition-colors">Back to marketplace</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 pt-8 pb-20">
      <Link to="/marketplace" className="inline-flex items-center gap-1 text-sm text-afri-muted hover:text-afri-text transition-colors mb-8">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back to marketplace
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Product visual */}
        <div className="aspect-square rounded-2xl bg-gradient-to-br from-afri-surface-light via-afri-surface to-afri-dark border border-afri-border/20 flex items-center justify-center overflow-hidden">
          <div className="text-8xl opacity-20">
            {product.category?.name === 'UI Kits' && '🎨'}
            {product.category?.name === 'Icons & Graphics' && '🖼️'}
            {product.category?.name === 'Templates' && '📄'}
            {product.category?.name === 'Code & Scripts' && '💻'}
            {product.category?.name === 'Music & Audio' && '🎵'}
            {product.category?.name === 'Freelance Services' && '🤝'}
            {!['UI Kits','Icons & Graphics','Templates','Code & Scripts','Music & Audio','Freelance Services'].includes(product.category?.name) && '📦'}
          </div>
        </div>

        {/* Product details */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-mono text-afri-orange bg-afri-orange/10 px-2.5 py-1 rounded-full">
              {product.category?.name}
            </span>
            {product._count?.orders > 0 && (
              <span className="text-xs text-afri-muted">
                {product._count.orders} sold
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-4">
            {product.title}
          </h1>

          <p className="text-afri-muted leading-relaxed mb-8">
            {product.description}
          </p>

          <div className="flex items-center gap-3 mb-8 p-4 rounded-xl bg-afri-surface border border-afri-border/20">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-afri-orange/20 to-afri-amber/20 flex items-center justify-center font-display font-bold text-afri-orange">
              {product.seller?.name?.charAt(0) || '?'}
            </div>
            <div>
              <p className="text-sm font-medium text-afri-text">{product.seller?.name}</p>
              <p className="text-xs text-afri-muted">{product.seller?.country || 'Africa'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-8">
            <span className="text-4xl font-display font-bold text-afri-amber">
              {formatSats(product.priceSats)}
            </span>
            <span className="text-lg font-mono text-afri-muted">satoshis</span>
          </div>

          {paid && order ? (
            <div className="p-6 rounded-xl bg-afri-green/10 border border-afri-green/20">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-afri-green/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-afri-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-afri-text">Purchase Complete!</h3>
                  <p className="text-sm text-afri-muted">Your asset is ready to download</p>
                </div>
              </div>
              <a
                href={product.assetUrl}
                download
                className="inline-flex items-center gap-2 px-6 py-3 bg-afri-green text-white font-medium rounded-xl hover:bg-afri-green/90 transition-colors mt-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Download Now
              </a>
            </div>
          ) : (
            <button
              onClick={handleBuy}
              disabled={buying}
              className="w-full py-4 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg hover:shadow-afri-orange/20 disabled:opacity-50 transition-all text-lg"
            >
              {buying ? 'Creating invoice...' : `Pay ${formatSats(product.priceSats)} sats with Lightning`}
            </button>
          )}

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-afri-red/10 border border-afri-red/20 text-sm text-afri-red">
              {error}
            </div>
          )}

          <div className="mt-6 flex items-center gap-2 text-xs text-afri-muted">
            <svg className="w-4 h-4 text-afri-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Instant delivery · No refunds on digital goods
          </div>
        </div>
      </div>

      {showPayment && order && (
        <PaymentModal order={order} onClose={() => setShowPayment(false)} onPaid={handlePaid} />
      )}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
