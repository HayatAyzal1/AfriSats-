'use client';
import { useState, useEffect } from 'react';
import { X, CheckCircle } from 'lucide-react';

export default function CheckoutModal({ item, isOpen, onClose }) {
  const [step, setStep] = useState('loading');

  useEffect(() => {
    if (isOpen && item) {
      setStep('loading');
      setTimeout(() => setStep('invoice'), 2000);
    }
  }, [isOpen, item]);

  const simulatePayment = () => {
    setStep('waiting');
    setTimeout(() => setStep('paid'), 5000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 border border-white/10 rounded-2xl max-w-md w-full p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-2">Complete Purchase</h2>
        <p className="text-gray-400 text-sm mb-6">{item?.title}</p>

        {step === 'loading' && (
          <div className="text-center py-8">
            <div className="animate-pulse text-[#F0B90B]">Generating invoice...</div>
          </div>
        )}

        {step === 'invoice' && (
          <div>
            <div className="bg-white p-4 rounded-xl inline-block mx-auto block">
              <div className="w-48 h-48 bg-gray-300 flex items-center justify-center text-gray-500">
                QR Code Placeholder
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className="text-[#F0B90B] font-bold">{item?.price_sats.toLocaleString()} sats</p>
              <button
                onClick={simulatePayment}
                className="mt-2 w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Pay with WebLN / Alby ⚡️
              </button>
            </div>
          </div>
        )}

        {step === 'waiting' && (
          <div className="text-center py-8">
            <div className="animate-pulse text-[#F0B90B]">⏳ Waiting for payment...</div>
          </div>
        )}

        {step === 'paid' && (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto" />
            <h3 className="text-2xl font-bold text-green-400 mt-2">Payment Successful!</h3>
            <p className="text-gray-400 text-sm mt-1">Settled in &lt;1 second ⚡️</p>
            <a
              href="#"
              className="mt-4 inline-block bg-[#F0B90B] text-black font-bold px-6 py-2 rounded-lg hover:bg-[#D4A000] transition"
            >
              Download Asset
            </a>
          </div>
        )}

        {step === 'error' && (
          <div className="text-center py-8">
            <p className="text-red-400">Failed to create invoice. Please try again.</p>
            <button
              onClick={() => setStep('loading')}
              className="mt-4 bg-[#F0B90B] text-black font-bold px-6 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
