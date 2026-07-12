import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AnimatedCheck from "../components/AnimatedCheck";
import Footer from "../components/Footer";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError("Não foi possível enviar o e-mail. Verifique o endereço digitado.");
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
          <h1 className="text-xl font-display font-bold">Recuperar senha</h1>
          <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted mt-1 text-center">
            Enviaremos um link de redefinição para o seu e-mail
          </p>
        </div>

        {sent ? (
          <div className="flex flex-col items-center text-center gap-3 py-4">
            <div className="text-brand-green">
              <AnimatedCheck size={40} />
            </div>
            <p className="text-sm">
              Enviamos um link para <strong>{email}</strong>. Confira sua caixa de entrada (e o spam).
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">E-mail</label>
              <input
                type="email"
                required
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@empresa.com"
              />
            </div>
            {error && <p className="text-sm text-brand-coral bg-brand-coral/10 rounded-lg px-3 py-2">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              <Mail size={18} />
              {loading ? "Enviando..." : "Enviar link de recuperação"}
            </button>
          </form>
        )}

        <p className="text-center mt-5 text-sm">
          <Link to="/login" className="text-navy-500 hover:underline">Voltar para o login</Link>
        </p>
      </motion.div>
      <Footer />
    </div>
  );
}
