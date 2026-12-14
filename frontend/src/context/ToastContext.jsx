import { createContext, useContext, useState } from 'react';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = (message) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 4000);
  };
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <div role="status" className="card fixed right-4 bottom-4 z-50 px-4 py-3 text-sm">{toast.message}</div>}
    </ToastContext.Provider>
  );
}
