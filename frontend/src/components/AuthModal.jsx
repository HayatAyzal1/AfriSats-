import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', country: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password, form.country);
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-afri-surface border border-afri-border/50 rounded-2xl shadow-2xl shadow-black/40 p-8 animate-fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-afri-muted hover:text-afri-text transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-afri-orange to-afri-amber flex items-center justify-center font-display font-bold text-lg text-white">
            ₿
          </div>
          <h2 className="text-2xl font-display font-bold text-afri-text">
            {mode === 'login' ? 'Welcome back' : 'Join AfriSats'}
          </h2>
          <p className="text-sm text-afri-muted mt-1">
            {mode === 'login' ? 'Sign in to continue trading' : 'Create your account to start buying and selling'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-afri-red/10 border border-afri-red/20 text-sm text-afri-red">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-sm text-afri-muted mb-1.5">Full name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 focus:ring-1 focus:ring-afri-orange/20 transition-all"
                  placeholder="e.g. Amara Okafor"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-afri-muted mb-1.5">Country</label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 focus:ring-1 focus:ring-afri-orange/20 transition-all"
                  placeholder="e.g. Nigeria"
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-sm text-afri-muted mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 focus:ring-1 focus:ring-afri-orange/20 transition-all"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-afri-muted mb-1.5">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 focus:ring-1 focus:ring-afri-orange/20 transition-all"
              placeholder="Min. 6 characters"
              minLength={6}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg hover:shadow-afri-orange/20 disabled:opacity-50 transition-all"
          >
            {loading ? 'Loading...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            className="text-sm text-afri-muted hover:text-afri-orange transition-colors"
          >
            {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
