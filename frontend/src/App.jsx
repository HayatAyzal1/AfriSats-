import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { useToast } from './hooks/useToast';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import ProductDetail from './pages/ProductDetail';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';

function AppContent() {
  const toast = useToast();

  return (
    <ToastProvider value={toast}>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/orders" element={<Orders />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ToastProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

function Footer() {
  return (
    <footer className="border-t border-afri-border/30 py-8 mt-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-display font-bold gradient-text">AfriSats</span>
            <span className="text-afri-muted text-sm">— borderless trade, instant settlement</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-afri-muted">
            <span>Powered by Bitcoin Lightning</span>
            <span className="w-1 h-1 rounded-full bg-afri-orange/50" />
            <a href="https://lnbits.com" target="_blank" rel="noreferrer" className="hover:text-afri-orange transition-colors">LNbits</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
