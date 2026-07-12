import { useEffect, useState } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Pencil, Trash2, Send } from "lucide-react";
import Topbar from "../components/Topbar";
import ClientFormModal from "../components/ClientFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import { getClient, updateClient, deleteClient, listHistory, addHistoryEntry } from "../lib/clients";
import { useAuth } from "../context/AuthContext";

function formatMoney(v) {
  if (!v) return "Não informado";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
}
function formatDateTime(ts) {
  if (!ts) return "-";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleString("pt-BR");
}

const fields = [
  ["company", "Empresa"],
  ["contact", "E-mail / Instagram"],
  ["phone", "Telefone / WhatsApp"],
  ["address", "Endereço"],
];

export default function ClientDetail() {
  const { id } = useParams();
  const { openSidebar } = useOutletContext();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [history, setHistory] = useState([]);
  const [note, setNote] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const c = await getClient(id);
      setClient(c);
      const h = await listHistory(id);
      setHistory(h);
    } catch (err) {
      console.error(err);
      setError(
        err.code === "permission-denied"
          ? "Sem permissão para ler os dados. Verifique as regras do Firestore no console do Firebase."
          : "Não foi possível carregar o cliente."
      );
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleAddNote(e) {
    e.preventDefault();
    if (!note.trim()) return;
    setSending(true);
    try {
      await addHistoryEntry(id, note.trim(), user.uid, profile?.name || user.email);
      setNote("");
      const h = await listHistory(id);
      setHistory(h);
    } finally {
      setSending(false);
    }
  }

  async function handleSaveEdit(data) {
    await updateClient(id, data);
    await load();
  }

  async function handleDelete() {
    await deleteClient(id);
    navigate("/clientes");
  }

  if (!client) {
    return (
      <>
        <Topbar title="Cliente" onMenuClick={openSidebar} />
        <main className="px-5 md:px-8">
          {error ? (
            <div className="card p-4 border-brand-coral/30 bg-brand-coral/5 text-sm text-brand-coral">{error}</div>
          ) : (
            <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted">Carregando...</p>
          )}
        </main>
      </>
    );
  }

  return (
    <>
      <Topbar
        title={client.name}
        subtitle={client.company || "Detalhes do cliente"}
        onMenuClick={openSidebar}
        actions={
          <div className="flex gap-2">
            <button onClick={() => setEditOpen(true)} className="btn-secondary !px-3"><Pencil size={17} /></button>
            <button onClick={() => setDeleteOpen(true)} className="w-10 h-10 rounded-xl flex items-center justify-center text-brand-coral hover:bg-brand-coral/10"><Trash2 size={17} /></button>
          </div>
        }
      />

      <main className="px-5 md:px-8 pb-10 space-y-5 max-w-3xl">
        <button onClick={() => navigate("/clientes")} className="text-sm text-ink-lightMuted dark:text-ink-darkMuted flex items-center gap-1 hover:text-navy-500">
          <ArrowLeft size={15} /> Voltar para clientes
        </button>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {fields.map(([key, label]) => (
            <div key={key}>
              <p className="label !mb-1">{label}</p>
              <p className="text-sm">{client[key] || "Não informado"}</p>
            </div>
          ))}
          <div>
            <p className="label !mb-1">Orçamento final</p>
            <p className="text-sm font-mono">{formatMoney(client.budgetFinal)}</p>
          </div>
          <div>
            <p className="label !mb-1">Cadastrado em</p>
            <p className="text-sm">{formatDateTime(client.createdAt)}</p>
          </div>
          {client.notes && (
            <div className="sm:col-span-2">
              <p className="label !mb-1">Observações</p>
              <p className="text-sm whitespace-pre-wrap">{client.notes}</p>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
          <h2 className="font-display font-bold mb-4">Histórico de observações</h2>

          <form onSubmit={handleAddNote} className="flex gap-2 mb-5">
            <input
              className="input-field flex-1"
              placeholder="Registrar uma nova observação..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button type="submit" disabled={sending} className="btn-primary !px-4">
              <Send size={17} />
            </button>
          </form>

          {history.length === 0 ? (
            <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted">Nenhuma observação registrada ainda.</p>
          ) : (
            <ul className="space-y-4">
              {history.map((h) => (
                <li key={h.id} className="border-l-2 border-navy-500/30 pl-4">
                  <p className="text-sm">{h.note}</p>
                  <p className="text-xs text-ink-lightMuted dark:text-ink-darkMuted mt-1">
                    {h.authorName || "Usuário"} · {formatDateTime(h.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </main>

      <ClientFormModal open={editOpen} onClose={() => setEditOpen(false)} onSave={handleSaveEdit} initialData={client} />
      <ConfirmDialog
        open={deleteOpen}
        title="Excluir cliente"
        message={`Tem certeza que deseja excluir "${client.name}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}
