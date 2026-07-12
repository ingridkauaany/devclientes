import { useEffect, useMemo, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Pencil, Trash2, FileDown, FileSpreadsheet, Eye } from "lucide-react";
import Topbar from "../components/Topbar";
import ClientFormModal from "../components/ClientFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import { listClients, createClient, updateClient, deleteClient } from "../lib/clients";
import { exportClientsToPDF, exportClientsToExcel } from "../lib/export";
import { useAuth } from "../context/AuthContext";

export default function Clients() {
  const { openSidebar } = useOutletContext();
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await listClients();
      setClients(data);
    } catch (err) {
      console.error(err);
      setError(
        err.code === "permission-denied"
          ? "Sem permissão para ler os clientes. Verifique se as regras do Firestore foram aplicadas no console do Firebase."
          : "Não foi possível carregar os clientes. Verifique sua conexão."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return clients;
    return clients.filter((c) => c.name?.toLowerCase().includes(search.trim().toLowerCase()));
  }, [clients, search]);

  async function handleSave(data) {
    if (editing?.id) {
      await updateClient(editing.id, data);
    } else {
      await createClient(data, user.uid);
    }
    await load();
  }

  async function handleDelete() {
    await deleteClient(toDelete.id);
    setToDelete(null);
    await load();
  }

  function openNew() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(client) {
    setEditing(client);
    setModalOpen(true);
  }

  return (
    <>
      <Topbar
        title="Clientes"
        subtitle={`${clients.length} cadastrado${clients.length === 1 ? "" : "s"}`}
        onMenuClick={openSidebar}
        actions={
          <div className="flex gap-2">
            <button onClick={() => exportClientsToPDF(filtered)} className="btn-secondary !px-3" title="Exportar PDF">
              <FileDown size={18} />
            </button>
            <button onClick={() => exportClientsToExcel(filtered)} className="btn-secondary !px-3" title="Exportar Excel">
              <FileSpreadsheet size={18} />
            </button>
          </div>
        }
      />

      <main className="px-5 md:px-8 pb-10 space-y-5">
        {error && (
          <div className="card p-4 border-brand-coral/30 bg-brand-coral/5 text-sm text-brand-coral">
            {error}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-lightMuted dark:text-ink-darkMuted" />
            <input
              className="input-field pl-11"
              placeholder="Buscar por nome..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button onClick={openNew} className="btn-primary flex items-center justify-center gap-2 shrink-0">
            <Plus size={18} />
            Novo cliente
          </button>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted p-6">Carregando...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14 px-6">
              <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted mb-3">
                {search ? "Nenhum cliente encontrado com esse nome." : "Nenhum cliente cadastrado ainda."}
              </p>
              {!search && (
                <button onClick={openNew} className="btn-primary inline-flex">Cadastrar primeiro cliente</button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-black/5 dark:divide-white/5">
              <AnimatePresence initial={false}>
                {filtered.map((c) => (
                  <motion.li
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 px-5 py-4"
                  >
                    <Link to={`/clientes/${c.id}`} className="min-w-0 flex-1">
                      <p className="font-medium truncate">{c.name}</p>
                      <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted truncate">
                        {[c.company, c.phone].filter(Boolean).join(" · ") || "Sem detalhes adicionais"}
                      </p>
                    </Link>
                    <div className="flex items-center gap-1 shrink-0">
                      <Link to={`/clientes/${c.id}`} className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-lightMuted dark:text-ink-darkMuted hover:bg-black/5 dark:hover:bg-white/5" title="Ver detalhes">
                        <Eye size={17} />
                      </Link>
                      <button onClick={() => openEdit(c)} className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-lightMuted dark:text-ink-darkMuted hover:bg-black/5 dark:hover:bg-white/5" title="Editar">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => setToDelete(c)} className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-coral hover:bg-brand-coral/10" title="Excluir">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </main>

      <ClientFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialData={editing}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Excluir cliente"
        message={`Tem certeza que deseja excluir "${toDelete?.name}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
