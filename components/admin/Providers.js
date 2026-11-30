'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CircleCheck, CircleAlert, X } from 'lucide-react';

// ---------- Toasts (success / error notifications) ----------
const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

// ---------- Confirmation dialogs for destructive actions ----------
const ConfirmContext = createContext(async () => false);
export const useConfirm = () => useContext(ConfirmContext);

export default function AdminProviders({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);

  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setDialog({
          title: 'Are you sure?',
          message: '',
          confirmLabel: 'Delete',
          danger: true,
          ...(typeof options === 'string' ? { message: options } : options),
        });
      }),
    []
  );

  function close(result) {
    resolver.current?.(result);
    resolver.current = null;
    setDialog(null);
  }

  return (
    <ToastContext.Provider value={toast}>
      <ConfirmContext.Provider value={confirm}>
        {children}

        <div className="toast-stack" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast-${t.type}`} role="status">
              {t.type === 'success' ? <CircleCheck size={18} /> : <CircleAlert size={18} />}
              <span>{t.message}</span>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>

        {dialog && (
          <div className="modal-backdrop" role="presentation" onClick={() => close(false)}>
            <div
              className="modal modal-sm"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirm-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-body">
                <h3 id="confirm-title">{dialog.title}</h3>
                <p>{dialog.message}</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => close(false)} autoFocus>
                  Cancel
                </button>
                <button
                  type="button"
                  className={`btn ${dialog.danger ? 'btn-danger' : 'btn-primary'}`}
                  onClick={() => close(true)}
                >
                  {dialog.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </ConfirmContext.Provider>
    </ToastContext.Provider>
  );
}
