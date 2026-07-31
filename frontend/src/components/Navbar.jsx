import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-afri-dark/80 backdrop-blur-xl border-b border-afri-border/20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-afri-orange to-afri-amber flex items-center justify-center font-display font-bold text-sm text-white group-hover:shadow-lg group-hover:shadow-afri-orange/20 transition-shadow">
              ₿
            </div>
            <span className="text-lg font-display font-bold gradient-text">AfriSats</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/marketplace" className="text-sm text-afri-muted hover:text-afri-text transition-colors">
              Marketplace
            </Link>
            {user && (
              <>
                <Link to="/dashboard" className="text-sm text-afri-muted hover:text-afri-text transition-colors">
                  Sell
                </Link>
                <Link to="/orders" className="text-sm text-afri-muted hover:text-afri-text transition-colors">
                  Orders
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-afri-surface hover:bg-afri-surface-light border border-afri-border/30 transition-all"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-afri-orange to-afri-amber flex items-center justify-center text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-afri-text">{user.name.split(' ')[0]}</span>
                </button>
                {showUserMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                    <div className="absolute right-0 mt-2 w-48 bg-afri-surface border border-afri-border/50 rounded-xl shadow-2xl shadow-black/50 z-20 py-2">
                      <div className="px-4 py-2 border-b border-afri-border/20">
                        <p className="text-sm text-afri-text font-medium">{user.name}</p>
                        <p className="text-xs text-afri-muted">{user.email}</p>
                      </div>
                      <Link to="/dashboard" className="block px-4 py-2 text-sm text-afri-muted hover:text-afri-text hover:bg-afri-surface-light/50 transition-colors" onClick={() => setShowUserMenu(false)}>
                        Dashboard
                      </Link>
                      <Link to="/orders" className="block px-4 py-2 text-sm text-afri-muted hover:text-afri-text hover:bg-afri-surface-light/50 transition-colors" onClick={() => setShowUserMenu(false)}>
                        Orders
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-afri-red hover:bg-afri-surface-light/50 transition-colors"
                      >
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-afri-orange to-afri-amber text-white rounded-lg hover:shadow-lg hover:shadow-afri-orange/20 transition-all"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
