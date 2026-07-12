import { Menu, Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function Topbar({ title, subtitle, onMenuClick, actions }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex items-center gap-4 px-5 md:px-8 py-5 sticky top-0 z-20 bg-surface-lightAlt/80 dark:bg-navy-900/80 backdrop-blur-md">
      <button
        onClick={onMenuClick}
        className="md:hidden text-ink-light dark:text-ink-dark"
      >
        <Menu size={22} />
      </button>
      <div className="min-w-0">
        <h1 className="text-xl md:text-2xl font-display font-bold truncate">{title}</h1>
        {subtitle && <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted truncate">{subtitle}</p>}
      </div>
      <div className="ml-auto flex items-center gap-2 shrink-0">
        {actions}
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-xl flex items-center justify-center bg-black/5 dark:bg-white/10 text-ink-light dark:text-ink-dark hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
          aria-label="Alternar tema"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
