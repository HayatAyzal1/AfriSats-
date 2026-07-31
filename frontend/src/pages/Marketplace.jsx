import { useState, useEffect } from 'react';
import { api } from '../api';
import ProductCard from '../components/ProductCard';

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryId, setCategoryId] = useState('');
  const [search, setSearch] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await api.getProducts({ categoryId: categoryId || undefined, search: search || undefined, take: 50 });
      setProducts(data.products);
      setTotal(data.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    loadProducts();
  }, [categoryId]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts();
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-20">
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-afri-text mb-2">
          Marketplace
        </h1>
        <p className="text-afri-muted">Browse digital products from creators across Africa</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-10">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-afri-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 bg-afri-surface border border-afri-border/50 rounded-xl text-afri-text placeholder-afri-muted/50 focus:outline-none focus:border-afri-orange/50 transition-all"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 bg-afri-surface-light hover:bg-afri-border text-afri-text rounded-xl transition-colors text-sm font-medium">
            Search
          </button>
        </form>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="px-4 py-2.5 bg-afri-surface border border-afri-border/50 rounded-xl text-afri-text focus:outline-none focus:border-afri-orange/50 transition-all text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name} ({c._count?.products || 0})</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-afri-surface border border-afri-border/20 rounded-xl overflow-hidden animate-pulse">
              <div className="aspect-[16/9] bg-afri-surface-light" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-afri-surface-light rounded w-1/3" />
                <div className="h-5 bg-afri-surface-light rounded w-2/3" />
                <div className="h-4 bg-afri-surface-light rounded w-full" />
                <div className="h-4 bg-afri-surface-light rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-4xl mb-4 opacity-30">📦</div>
          <h3 className="text-xl font-display font-semibold text-afri-text mb-2">No products found</h3>
          <p className="text-afri-muted">Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-afri-muted">{total} product{total !== 1 ? 's' : ''} found</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
