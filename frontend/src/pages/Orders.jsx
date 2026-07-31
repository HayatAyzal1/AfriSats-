import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

function formatSats(n) {
  return new Intl.NumberFormat().format(n);
}

export default function Orders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bought, setBought] = useState([]);
  const [sold, setSold] = useState([]);
  const [tab, setTab] = useState('bought');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    api.getOrderHistory()
      .then((data) => {
        setBought(data.bought);
        setSold(data.sold);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const statusBadge = (status) => {
    const styles = {
      paid: 'bg-afri-green/10 text-afri-green border-afri-green/20',
      pending: 'bg-afri-orange/10 text-afri-orange border-afri-orange/20',
      expired: 'bg-afri-red/10 text-afri-red border-afri-red/20',
      completed: 'bg-afri-green/10 text-afri-green border-afri-green/20',
      refunded: 'bg-afri-muted/10 text-afri-muted border-afri-muted/20',
    };
    return styles[status] || styles.pending;
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 pt-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-afri-surface rounded w-1/4" />
          <div className="h-4 bg-afri-surface rounded w-1/2" />
          <div className="h-20 bg-afri-surface rounded-xl" />
          <div className="h-20 bg-afri-surface rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 pt-12 pb-20">
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-2">Orders</h1>
        <p className="text-afri-muted">Track your purchases and sales</p>
      </div>

      <div className="flex gap-1 mb-8 p-1 rounded-xl bg-afri-surface border border-afri-border/20 w-fit">
        <button
          onClick={() => setTab('bought')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'bought' ? 'bg-afri-orange text-white' : 'text-afri-muted hover:text-afri-text'}`}
        >
          Purchases ({bought.length})
        </button>
        <button
          onClick={() => setTab('sold')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'sold' ? 'bg-afri-orange text-white' : 'text-afri-muted hover:text-afri-text'}`}
        >
          Sales ({sold.length})
        </button>
      </div>

      {tab === 'bought' && (
        bought.length === 0 ? (
          <div className="text-center py-16 bg-afri-surface/30 rounded-2xl border border-dashed border-afri-border/30">
            <div className="text-4xl mb-4 opacity-30">🛍️</div>
            <h3 className="text-xl font-display font-semibold text-afri-text mb-2">No purchases yet</h3>
            <Link to="/marketplace" className="text-afri-orange hover:text-afri-amber transition-colors text-sm">Browse the marketplace</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bought.map((order) => (
              <Link
                key={order.id}
                to={`/products/${order.product.id}`}
                className="flex items-center gap-4 p-4 rounded-xl bg-afri-surface border border-afri-border/20 hover:border-afri-border/50 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-afri-text">{order.product.title}</p>
                  <p className="text-xs text-afri-muted mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold text-afri-amber">{formatSats(order.product.priceSats)} <span className="text-xs font-mono text-afri-muted">sats</span></p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusBadge(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </Link>
            ))}
          </div>
        )
      )}

      {tab === 'sold' && (
        sold.length === 0 ? (
          <div className="text-center py-16 bg-afri-surface/30 rounded-2xl border border-dashed border-afri-border/30">
            <div className="text-4xl mb-4 opacity-30">📦</div>
            <h3 className="text-xl font-display font-semibold text-afri-text mb-2">No sales yet</h3>
            <Link to="/dashboard" className="text-afri-orange hover:text-afri-amber transition-colors text-sm">Create a product</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sold.map((order) => (
              <div key={order.id} className="flex items-center gap-4 p-4 rounded-xl bg-afri-surface border border-afri-border/20">
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-afri-text">{order.product.title}</p>
                  <p className="text-xs text-afri-muted mt-0.5">
                    Sold to {order.buyer.name} · {order.buyer.country}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold text-afri-amber">{formatSats(order.product.priceSats)} <span className="text-xs font-mono text-afri-muted">sats</span></p>
                  <p className="text-xs text-afri-muted">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusBadge(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
