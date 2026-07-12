import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, UserCircle, LogOut, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/perfil", label: "Perfil", icon: UserCircle },
];

export default function Sidebar({ open, onClose }) {
  const { logout, profile, user } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed md:static z-40 top-0 left-0 h-full w-64 bg-navy-800 text-white flex flex-col
        transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        <div className="flex items-center gap-3 px-6 py-6">
          <img src="/logo.png" alt="DevClientes" className="w-10 h-10 rounded-xl" />
          <div>
            <p className="font-display font-bold leading-tight">DevClientes</p>
            <p className="text-xs text-white/50">Gestão de clientes</p>
          </div>
          <button onClick={onClose} className="ml-auto md:hidden text-white/60">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 mt-2">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div
              className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-sm font-semibold shrink-0"
              style={{ backgroundColor: profile?.avatarColor || "#2F5FA8" }}
            >
              {profile?.photoUrl ? (
                <img src={profile.photoUrl} alt="Foto de perfil" className="w-full h-full object-cover" />
              ) : (
                (profile?.name || user?.email || "?").charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{profile?.name || "Usuário"}</p>
              <p className="text-xs text-white/50 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors"
          >
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}
