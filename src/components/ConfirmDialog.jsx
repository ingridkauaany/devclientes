import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = "Confirmar" }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-surface-light dark:bg-surface-dark rounded-xl2 p-6 w-full max-w-sm"
          >
            <div className="w-11 h-11 rounded-full bg-brand-coral/10 text-brand-coral flex items-center justify-center mb-4">
              <AlertTriangle size={20} />
            </div>
            <h3 className="font-display font-bold text-lg mb-1">{title}</h3>
            <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted mb-5">{message}</p>
            <div className="flex gap-3">
              <button onClick={onCancel} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={onConfirm} className="btn-danger flex-1 bg-brand-coral/10">{confirmLabel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
