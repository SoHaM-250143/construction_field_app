import { createContext, useContext, useState, useCallback, useRef } from 'react';
import styles from './ToastContext.module.css';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timerRef = useRef({});

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 350);
  }, []);

  const toast = useCallback(({ type = 'info', title, message, duration = 4500 }) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, title, message, exiting: false }]);
    timerRef.current[id] = setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  const success = useCallback((title, message) => toast({ type: 'success', title, message }), [toast]);
  const error = useCallback((title, message) => toast({ type: 'error', title, message }), [toast]);
  const info = useCallback((title, message) => toast({ type: 'info', title, message }), [toast]);

  const ICONS = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };

  return (
    <ToastContext.Provider value={{ toast, success, error, info, dismiss }}>
      {children}
      <div className={styles.container} role="region" aria-label="Notifications">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`${styles.toast} ${styles[t.type]} ${t.exiting ? styles.exit : ''}`}
            role="alert"
          >
            <span className={styles.icon}>{ICONS[t.type]}</span>
            <div className={styles.body}>
              {t.title && <p className={styles.title}>{t.title}</p>}
              {t.message && <p className={styles.message}>{t.message}</p>}
            </div>
            <button className={styles.close} onClick={() => dismiss(t.id)} aria-label="Dismiss">✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
