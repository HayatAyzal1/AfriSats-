import { Link } from 'react-router-dom';

function formatSats(n) {
  return new Intl.NumberFormat().format(n);
}

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="group block bg-afri-surface border border-afri-border/20 rounded-xl overflow-hidden hover:border-afri-orange/30 card-glow transition-all duration-300"
    >
      <div className="aspect-[16/9] bg-gradient-to-br from-afri-surface-light via-afri-surface to-afri-dark flex items-center justify-center overflow-hidden">
        <div className="text-4xl opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500">
          {product.category?.name === 'UI Kits' && '🎨'}
          {product.category?.name === 'Icons & Graphics' && '🖼️'}
          {product.category?.name === 'Templates' && '📄'}
          {product.category?.name === 'Code & Scripts' && '💻'}
          {product.category?.name === 'Music & Audio' && '🎵'}
          {product.category?.name === 'Freelance Services' && '🤝'}
          {!['UI Kits','Icons & Graphics','Templates','Code & Scripts','Music & Audio','Freelance Services'].includes(product.category?.name) && '📦'}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-mono text-afri-orange bg-afri-orange/10 px-2 py-0.5 rounded-full">
            {product.category?.name || 'General'}
          </span>
          <span className="text-xs text-afri-muted">
            by {product.seller?.name}
          </span>
        </div>
        <h3 className="font-display font-semibold text-afri-text group-hover:text-afri-orange transition-colors line-clamp-1">
          {product.title}
        </h3>
        <p className="text-sm text-afri-muted mt-1.5 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-afri-border/20">
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-display font-bold text-afri-amber">
              {formatSats(product.priceSats)}
            </span>
            <span className="text-sm font-mono text-afri-muted">sats</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-afri-muted">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            {product._count?.orders || 0} sold
          </div>
        </div>
      </div>
    </Link>
  );
}
