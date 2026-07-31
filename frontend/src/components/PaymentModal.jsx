import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../api';

export default function PaymentModal({ order, onClose, onPaid }) {
  const [status, setStatus] = useState('pending');
  const [error, setError] = useState('');
  const [hasWebLN, setHasWebLN] = useState(false);
  const [weblnLoading, setWeblnLoading] = useState(false);
  const pollRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.webln) {
      setHasWebLN(true);
    }
  }, []);

  const checkStatus = useCallback(async () => {
    try {
      const result = await api.checkPaymentStatus(order.id);
      if (result.status === 'paid') {
        setStatus('paid');
        clearInterval(pollRef.current);
        return true;
      }
      if (result.status === 'expired') {
        setStatus('expired');
        clearInterval(pollRef.current);
        return true;
      }
    } catch (e) {
      setError(e.message);
    }
    return false;
  }, [order.id]);

  useEffect(() => {
    pollRef.current = setInterval(checkStatus, 3000);
    return () => clearInterval(pollRef.current);
  }, [checkStatus]);

  const handleCopy = () => {
    navigator.clipboard.writeText(order.payment?.paymentRequest || '');
  };

  const handleWebLN = async () => {
    if (!window.webln) return;
    setWeblnLoading(true);
    setError('');
    try {
      await window.webln.enable();
      const payRes = await window.webln.sendPayment(order.payment.paymentRequest);
      if (payRes?.preimage) {
        setStatus('paid');
        clearInterval(pollRef.current);
      }
    } catch (e) {
      setError(e.message || 'WebLN payment failed');
    } finally {
      setWeblnLoading(false);
    }
  };

  const handleDone = () => {
    onPaid(order);
    onClose();
  };

  const handleRetry = () => {
    onClose();
  };

  const paymentRequest = order.payment?.paymentRequest || '';
  const amountSats = order.payment?.amountSats || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-afri-surface border border-afri-border/50 rounded-2xl shadow-2xl shadow-black/40 p-8 animate-fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-afri-muted hover:text-afri-text transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        {status === 'paid' ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-afri-green/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-afri-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-display font-bold text-afri-text mb-2">Payment Confirmed!</h3>
            <p className="text-afri-muted text-sm mb-6">Your asset is now ready for download.</p>
            <button
              onClick={handleDone}
              className="w-full py-3 bg-gradient-to-r from-afri-green to-emerald-500 text-white font-medium rounded-xl hover:shadow-lg transition-all"
            >
              Download Now
            </button>
          </div>
        ) : status === 'expired' ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-afri-red/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-afri-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-display font-bold text-afri-text mb-2">Invoice Expired</h3>
            <p className="text-afri-muted text-sm mb-6">The payment window has closed. Please try again.</p>
            <button
              onClick={handleRetry}
              className="w-full py-3 bg-gradient-to-r from-afri-orange to-afri-amber text-white font-medium rounded-xl hover:shadow-lg transition-all"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="text-center mb-6">
              <h3 className="text-xl font-display font-bold text-afri-text mb-1">Pay with Lightning</h3>
              <p className="text-sm text-afri-muted">Scan the QR or pay directly with your wallet</p>
            </div>

            <div className="flex justify-center mb-6">
              <div className="bg-white p-4 rounded-xl">
                <div className="w-48 h-48 flex items-center justify-center">
                  <QRCode value={paymentRequest} size={180} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="text-3xl font-display font-bold text-afri-amber">
                {new Intl.NumberFormat().format(amountSats)}
              </span>
              <span className="text-sm font-mono text-afri-muted">sats</span>
            </div>

            {/* WebLN Button */}
            {hasWebLN && (
              <button
                onClick={handleWebLN}
                disabled={weblnLoading}
                className="w-full py-3 mb-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white font-medium rounded-xl hover:shadow-lg disabled:opacity-50 transition-all"
              >
                {weblnLoading ? 'Processing...' : 'Pay with WebLN'}
              </button>
            )}

            {/* Manual copy */}
            <div className="bg-afri-dark rounded-xl p-3 mb-4">
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs font-mono text-afri-muted truncate">
                  {paymentRequest}
                </code>
                <button
                  onClick={handleCopy}
                  className="shrink-0 px-3 py-1.5 text-xs font-medium bg-afri-surface-light hover:bg-afri-border text-afri-text rounded-lg transition-colors"
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-afri-muted">
              <div className="w-4 h-4 rounded-full border-2 border-afri-orange border-t-transparent animate-spin" />
              Waiting for payment...
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-afri-red/10 border border-afri-red/20 text-sm text-afri-red text-center">
                {error}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function QRCode({ value, size }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    import('qrcode').then((QRCode) => {
      if (mounted && canvasRef.current) {
        QRCode.toCanvas(canvasRef.current, value, {
          width: size,
          margin: 2,
          color: { dark: '#0B0B14', light: '#FFFFFF' },
        });
      }
    });
    return () => { mounted = false; };
  }, [value, size]);

  return <canvas ref={canvasRef} width={size} height={size} />;
}
