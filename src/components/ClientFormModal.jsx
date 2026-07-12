import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save } from "lucide-react";

const EMPTY = { name: "", company: "", contact: "", phone: "", address: "", notes: "", budgetFinal: "" };

export default function ClientFormModal({ open, onClose, onSave, initialData }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isEditing = Boolean(initialData?.id);

  useEffect(() => {
    if (open) {
      setForm(initialData ? { ...EMPTY, ...initialData } : EMPTY);
      setError("");
    }
  }, [open, initialData]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        budgetFinal: form.budgetFinal === "" ? null : Number(form.budgetFinal),
      });
      onClose();
    } catch (err) {
      console.error(err);
      setError(
        err.code === "permission-denied"
          ? "Sem permissão para salvar. Verifique se as regras do Firestore foram aplicadas no console do Firebase."
          : "Não foi possível salvar o cliente. Tente novamente."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-surface-light dark:bg-surface-dark w-full md:max-w-lg md:rounded-xl2 rounded-t-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-black/5 dark:border-white/5 sticky top-0 bg-surface-light dark:bg-surface-dark">
              <h2 className="text-lg font-display font-bold">
                {isEditing ? "Editar cliente" : "Novo cliente"}
              </h2>
              <button onClick={onClose} className="text-ink-lightMuted dark:text-ink-darkMuted">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Nome *</label>
                <input required className="input-field" value={form.name} onChange={(e) => update("name", e.target.value)} />
              </div>
              <div>
                <label className="label">Empresa (opcional)</label>
                <input className="input-field" value={form.company} onChange={(e) => update("company", e.target.value)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">E-mail / Instagram</label>
                  <input className="input-field" value={form.contact} onChange={(e) => update("contact", e.target.value)} />
                </div>
                <div>
                  <label className="label">Telefone / WhatsApp</label>
                  <input className="input-field" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Endereço</label>
                <input className="input-field" value={form.address} onChange={(e) => update("address", e.target.value)} />
              </div>
              <div>
                <label className="label">Observações</label>
                <textarea rows={3} className="input-field resize-none" value={form.notes} onChange={(e) => update("notes", e.target.value)} />
              </div>
              <div>
                <label className="label">Orçamento final (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input-field"
                  value={form.budgetFinal}
                  onChange={(e) => update("budgetFinal", e.target.value)}
                />
              </div>

              {error && (
                <p className="text-sm text-brand-coral bg-brand-coral/10 rounded-lg px-3 py-2">{error}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <Save size={18} />
                  {saving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
