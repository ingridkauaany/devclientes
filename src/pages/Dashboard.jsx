import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, TrendingUp, Wallet, ArrowRight } from "lucide-react";
import Topbar from "../components/Topbar";
import { listClients } from "../lib/clients";

function formatMoney(v) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);
}

function formatDate(ts) {
  if (!ts) return "-";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleDateString("pt-BR");
}

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.3 } }),
};

export default function Dashboard() {
  const { openSidebar } = useOutletContext();
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    listClients()
      .then((data) => setClients(data))
      .catch((err) => {
        console.error(err);
        setError(
          err.code === "permission-denied"
            ? "Sem permissão para ler os dados. Verifique se as regras do Firestore foram aplicadas no console do Firebase."
            : "Não foi possível carregar os dados. Verifique sua conexão."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const thisMonth = clients.filter((c) => {
    const d = c.createdAt?.toDate ? c.createdAt.toDate() : null;
    return d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const budgetThisMonth = thisMonth.reduce((sum, c) => sum + (Number(c.budgetFinal) || 0), 0);
  const latest = clients.slice(0, 5);

  const stats = [
    { label: "Total de clientes", value: clients.length, icon: Users, color: "text-navy-500 bg-navy-500/10" },
    { label: "Cadastrados este mês", value: thisMonth.length, icon: TrendingUp, color: "text-brand-green bg-brand-green/10" },
    { label: "Orçamentos do mês", value: formatMoney(budgetThisMonth), icon: Wallet, color: "text-brand-coral bg-brand-coral/10" },
  ];

  return (
    <>
      <Topbar title="Dashboard" subtitle="Visão geral dos seus clientes" onMenuClick={openSidebar} />
      <main className="px-5 md:px-8 pb-10 space-y-6">
        {error && (
          <div className="card p-4 border-brand-coral/30 bg-brand-coral/5 text-sm text-brand-coral">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              className="card p-5"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${s.color}`}>
                <s.icon size={20} />
              </div>
              <p className="text-2xl font-display font-bold font-mono">{loading ? "—" : s.value}</p>
              <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="card p-5 md:p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold">Últimos clientes adicionados</h2>
            <Link to="/clientes" className="text-sm text-navy-500 hover:underline flex items-center gap-1">
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted">Carregando...</p>
          ) : latest.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted mb-3">Você ainda não cadastrou nenhum cliente.</p>
              <Link to="/clientes" className="btn-primary inline-flex">Cadastrar primeiro cliente</Link>
            </div>
          ) : (
            <div className="divide-y divide-black/5 dark:divide-white/5">
              {latest.map((c) => (
                <Link
                  key={c.id}
                  to={`/clientes/${c.id}`}
                  className="flex items-center justify-between py-3 hover:opacity-70 transition-opacity"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{c.name}</p>
                    <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted truncate">
                      {c.company || c.contact || "Sem empresa informada"}
                    </p>
                  </div>
                  <span className="text-xs text-ink-lightMuted dark:text-ink-darkMuted shrink-0 ml-3">
                    {formatDate(c.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </main>
    </>
  );
}
