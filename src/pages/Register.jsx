import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";

const ERROR_MESSAGES = {
  "auth/email-already-in-use": "Já existe uma conta com esse e-mail.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/invalid-email": "Digite um e-mail válido.",
};

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(ERROR_MESSAGES[err.code] || "Não foi possível criar a conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface-lightAlt dark:bg-navy-900 px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-sm card p-8"
      >
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="DevClientes" className="w-16 h-16 rounded-2xl mb-3" />
          <h1 className="text-xl font-display font-bold">Criar conta</h1>
          <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted mt-1">Comece a organizar seus clientes</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nome</label>
            <input required className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" />
          </div>
          <div>
            <label className="label">E-mail</label>
            <input type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@empresa.com" />
          </div>
          <div>
            <label className="label">Senha</label>
            <input type="password" required minLength={6} className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
          </div>

          {error && (
            <p className="text-sm text-brand-coral bg-brand-coral/10 rounded-lg px-3 py-2">{error}</p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            <UserPlus size={18} />
            {loading ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <p className="text-center mt-5 text-sm">
          Já tem conta?{" "}
          <Link to="/login" className="text-navy-500 hover:underline">Entrar</Link>
        </p>
      </motion.div>
      <Footer />
    </div>
  );
}
