/**
 * components/Toast.jsx
 * ---------------------------------------------------------------------
 * A lightweight self-dismissing toast notification. The parent stores
 * a toast message in state; this component renders it and clears it
 * after a delay via a callback.
 *
 * Props:
 *   toast     { message, type } | null   (type: 'success' | 'error' | 'info')
 *   onClose   () => void
 */
import { useEffect } from 'react';

function Toast({ toast, onClose }) {
  // When a toast appears, schedule its removal after 3 seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3000);
    // Clean up if the toast changes or the component unmounts.
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type || 'info'}`} role="status">
      {toast.message}
    </div>
  );
}

export default Toast;
