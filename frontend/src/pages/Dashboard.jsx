import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priceSats: '', categoryId: '', assetUrl: '', thumbnail: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    Promise.all([
      api.getProducts({ sellerId: user.id, take: 100 }).then(d => setProducts(d.products)),
      api.getCategories().then(setCategories),
    ]).finally(() => setLoading(false));
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const product = await api.createProduct({
        ...form,
        priceSats: parseInt(form.priceSats),
      });
      setProducts([product, ...products]);
      setShowForm(false);
      setForm({ title: '', description: '', priceSats: '', categoryId: '', assetUrl: '', thumbnail: '' });
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Archive this product?')) return;
    try {
      await api.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 pt-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-afri-surface rounded w-1/4" />
          <div className="h-4 bg-afri-surface rounded w-1/2" />
          <div className="h-32 bg-afri-surface rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 pt-12 pb-20">
      <div className="flex items-start justify-between mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-2">Seller Dashboard</h1>
          <p className="text-afri-muted">Manage your digital products and listings</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg hover:shadow-afri-orange/20 transition-all text-sm"
        >
          {showForm ? 'Cancel' : '+ New Product'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-10 p-6 rounded-2xl bg-afri-surface border border-afri-border/30">
          <h2 className="text-xl font-display font-semibold text-afri-text mb-6">Create New Product</h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-afri-red/10 border border-afri-red/20 text-sm text-afri-red">{error}</div>
          )}

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-afri-muted mb-1.5">Title</label>
              <input
                type="text" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-afri-muted mb-1.5">Category</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text focus:outline-none focus:border-afri-orange/50 transition-all"
                required
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-afri-muted mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 transition-all min-h-[100px]"
              required
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm text-afri-muted mb-1.5">Price (satoshis)</label>
              <input
                type="number" value={form.priceSats} min="1"
                onChange={(e) => setForm({ ...form, priceSats: e.target.value })}
                className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-afri-muted mb-1.5">Asset URL</label>
              <input
                type="url" value={form.assetUrl}
                onChange={(e) => setForm({ ...form, assetUrl: e.target.value })}
                className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-afri-muted mb-1.5">Thumbnail URL (optional)</label>
              <input
                type="url" value={form.thumbnail}
                onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                className="w-full px-4 py-2.5 bg-afri-dark border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 transition-all"
              />
            </div>
          </div>

          <button
            type="submit" disabled={submitting}
            className="px-6 py-3 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg hover:shadow-afri-orange/20 disabled:opacity-50 transition-all"
          >
            {submitting ? 'Creating...' : 'Publish Product'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {products.length === 0 ? (
          <div className="text-center py-16 bg-afri-surface/30 rounded-2xl border border-dashed border-afri-border/30">
            <div className="text-4xl mb-4 opacity-30">📦</div>
            <h3 className="text-xl font-display font-semibold text-afri-text mb-2">No products yet</h3>
            <p className="text-afri-muted text-sm mb-4">Create your first digital product to start selling</p>
            <button
              onClick={() => setShowForm(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg hover:shadow-afri-orange/20 transition-all text-sm"
            >
              Create Product
            </button>
          </div>
        ) : (
          products.map((p) => (
            <div key={p.id} className="flex items-center gap-4 p-4 rounded-xl bg-afri-surface border border-afri-border/20 hover:border-afri-border/50 transition-all">
              <div className="w-12 h-12 rounded-lg bg-afri-surface-light flex items-center justify-center text-xl opacity-50 shrink-0">
                {p.category?.name === 'UI Kits' && '🎨'}
                {p.category?.name === 'Icons & Graphics' && '🖼️'}
                {p.category?.name === 'Templates' && '📄'}
                {p.category?.name === 'Code & Scripts' && '💻'}
                {p.category?.name === 'Music & Audio' && '🎵'}
                {p.category?.name === 'Freelance Services' && '🤝'}
                {!['UI Kits','Icons & Graphics','Templates','Code & Scripts','Music & Audio','Freelance Services'].includes(p.category?.name) && '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${p.id}`} className="font-display font-semibold text-afri-text hover:text-afri-orange transition-colors">{p.title}</Link>
                <p className="text-xs text-afri-muted mt-0.5">{p.category?.name} · {p.status}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display font-bold text-afri-amber">{new Intl.NumberFormat().format(p.priceSats)} <span className="text-xs font-mono text-afri-muted">sats</span></p>
                <p className="text-xs text-afri-muted">{p._count?.orders || 0} sold</p>
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="px-3 py-1.5 text-xs text-afri-red hover:bg-afri-red/10 rounded-lg transition-colors"
              >
                Archive
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
