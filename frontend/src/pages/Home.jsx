import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import AuthModal from '../components/AuthModal';

export default function Home() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    api.getProducts({ take: 6 }).then((d) => setProducts(d.products)).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-afri-orange/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-afri-amber/5 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-32 md:pt-32 md:pb-40">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-afri-orange/10 border border-afri-orange/20 text-sm text-afri-orange font-medium mb-8 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-afri-orange animate-pulse" />
              Powered by Bitcoin Lightning Network
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold leading-tight mb-6 animate-slide-up">
              Borderless Digital Trade for
              <span className="gradient-text block mt-2">Every African</span>
            </h1>

            <p className="text-lg md:text-xl text-afri-muted max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Buy and sell digital products across borders instantly.
              No banks. No currency conversion. No waiting days for settlement.
              Just pure Bitcoin Lightning payments.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <Link
                to="/marketplace"
                className="px-8 py-3.5 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg hover:shadow-afri-orange/20 transition-all text-lg"
              >
                Browse Marketplace
              </Link>
              {!user && (
                <button
                  onClick={() => setShowAuth(true)}
                  className="px-8 py-3.5 text-afri-text font-medium rounded-xl border border-afri-border/50 hover:border-afri-orange/30 hover:bg-afri-surface-light/50 transition-all text-lg"
                >
                  Start Selling
                </button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto">
            {[
              { value: 'Instant', label: 'Settlement' },
              { value: '0%', label: 'Currency Fees' },
              { value: '1-5', label: 'Satoshis Fee' },
              { value: '54', label: 'African Countries' },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-4 rounded-xl bg-afri-surface/50 border border-afri-border/20">
                <div className="text-2xl md:text-3xl font-display font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-afri-muted mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t border-afri-border/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-4">
              How It Works
            </h2>
            <p className="text-afri-muted max-w-xl mx-auto">
              From listing to payment in under 30 seconds. No banks, no borders.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: '01', title: 'Seller Lists', desc: 'A creator uploads their digital product and sets a price in satoshis.' },
              { step: '02', title: 'Buyer Pays', desc: 'The buyer scans a Lightning invoice and pays from any wallet — Phoenix, Wallet of Satoshi, Alby, or Zeus.' },
              { step: '03', title: 'Instant Access', desc: 'Payment settles in seconds. The buyer instantly gets the download link. No waiting.' },
            ].map((item) => (
              <div key={item.step} className="text-center p-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-afri-orange/20 to-afri-amber/20 border border-afri-orange/20 flex items-center justify-center font-display font-bold text-afri-orange">
                  {item.step}
                </div>
                <h3 className="font-display font-semibold text-lg text-afri-text mb-2">{item.title}</h3>
                <p className="text-sm text-afri-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {products.length > 0 && (
        <section className="py-20 border-t border-afri-border/20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-2">
                  Featured Products
                </h2>
                <p className="text-afri-muted">Digital goods from creators across Africa</p>
              </div>
              <Link to="/marketplace" className="hidden sm:flex items-center gap-1 text-sm text-afri-orange hover:text-afri-amber transition-colors font-medium">
                View all
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why AfriSats */}
      <section className="py-20 border-t border-afri-border/20 bg-afri-surface/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-4">
              Why AfriSats?
            </h2>
            <p className="text-afri-muted max-w-xl mx-auto">
              Traditional payment methods were not built for African digital trade.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              { problem: 'Bank transfers take 3-5 days', solution: 'Lightning settlement in seconds' },
              { problem: 'Currency conversion fees up to 10%', solution: 'One global unit: satoshis' },
              { problem: 'PayPal unavailable in 30+ countries', solution: 'Any Lightning wallet works' },
              { problem: 'Minimum transaction fees too high', solution: 'Microtransactions under 1 sat' },
              { problem: 'SWIFT is slow and expensive', solution: 'No intermediaries needed' },
              { problem: 'Payment gateways require bank accounts', solution: 'Self-custodial Lightning wallets' },
            ].map((item) => (
              <div key={item.problem} className="flex gap-4 p-4 rounded-xl bg-afri-surface border border-afri-border/20">
                <div className="shrink-0 mt-1">
                  <div className="w-8 h-8 rounded-lg bg-afri-red/10 flex items-center justify-center">
                    <svg className="w-4 h-4 text-afri-red" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-afri-muted line-through">{item.problem}</p>
                  <p className="text-sm text-afri-green font-medium">{item.solution}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="p-10 rounded-2xl bg-gradient-to-br from-afri-orange/10 via-afri-amber/5 to-afri-surface border border-afri-orange/20">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-4">
              Ready to Trade Borderless?
            </h2>
            <p className="text-afri-muted mb-8 max-w-lg mx-auto">
              Join the marketplace that treats Bitcoin as infrastructure for African digital trade.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/marketplace"
                className="px-8 py-3.5 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg hover:shadow-afri-orange/20 transition-all"
              >
                Start Browsing
              </Link>
              {!user && (
                <button
                  onClick={() => setShowAuth(true)}
                  className="px-8 py-3.5 text-afri-text font-medium rounded-xl border border-afri-border/50 hover:border-afri-orange/30 transition-all"
                >
                  Create Account
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
