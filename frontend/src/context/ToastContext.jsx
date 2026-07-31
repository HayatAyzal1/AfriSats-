import { createContext, useContext } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children, value }) {
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm">
        {value.toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => value.removeToast(t.id)}
            className={`px-4 py-3 rounded-xl shadow-2xl text-sm font-medium cursor-pointer animate-slide-up border ${
              t.type === 'success'
                ? 'bg-afri-green/90 text-white border-afri-green/30'
                : t.type === 'error'
                ? 'bg-afri-red/90 text-white border-afri-red/30'
                : 'bg-afri-surface-light text-afri-text border-afri-border/50'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToastContext() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToastContext must be inside ToastProvider');
  return ctx;
}
