export default function Footer({ className = "" }) {
  return (
    <footer
      className={`text-center text-xs text-ink-lightMuted dark:text-ink-darkMuted py-4 px-4 ${className}`}
    >
      Criado por <span className="font-medium">Ingrid Dev</span> — Agência DevCode
    </footer>
  );
}
