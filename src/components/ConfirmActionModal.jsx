import React, { useEffect, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function ConfirmActionModal({
  open,
  title = 'Confirmar acción',
  message = '¿Estás seguro de que querés continuar?',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger', // 'danger' | 'primary'
  onConfirm,
  onCancel,
  darkMode = false,
}) {
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setSubmitting(false);
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (!submitting && onCancel) onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onCancel]);

  if (!open) return null;

  const handleConfirmClick = async () => {
    if (submitting || !onConfirm) return;
    setSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="modal-overlay fixed inset-0 bg-[#060912]/65 backdrop-blur-md z-[90] flex items-center justify-center p-4"
      onClick={() => {
        if (!submitting && onCancel) onCancel();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-modal-enter max-w-md w-full rounded-[24px] p-6 border shadow-2xl space-y-4 ${
          darkMode
            ? 'bg-[#121826] border-white/12 text-white'
            : 'bg-white border-black/10 text-[#0E1424]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                variant === 'danger'
                  ? 'bg-[#FF3B30]/15 text-[#FF3B30]'
                  : 'bg-[#3D5AFE]/15 text-[#3D5AFE]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold leading-snug">{title}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                {variant === 'danger' ? 'Acción registrada en auditoría' : 'Confirmación del sistema'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            aria-label="Cerrar"
            className="p-1.5 rounded-xl text-zinc-400 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className={`text-xs leading-relaxed whitespace-pre-line ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
          {message}
        </p>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
              darkMode
                ? 'bg-[#1A2234] border-white/10 text-zinc-200 hover:bg-white/10'
                : 'bg-[#F1F4FA] border-black/10 text-[#0E1424] hover:bg-black/5'
            }`}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            autoFocus
            disabled={submitting}
            onClick={handleConfirmClick}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-md transition disabled:opacity-60 ${
              variant === 'danger'
                ? 'bg-[#FF3B30] hover:bg-[#E02E24]'
                : 'btn-primary-glow'
            }`}
          >
            {variant === 'danger' && <Trash2 className="w-3.5 h-3.5" />}
            <span>{submitting ? 'Procesando...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
