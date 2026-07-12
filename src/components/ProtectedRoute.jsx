import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-surface-lightAlt dark:bg-navy-900">
        <img src="/logo.png" alt="DevClientes" className="w-14 h-14 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
}
