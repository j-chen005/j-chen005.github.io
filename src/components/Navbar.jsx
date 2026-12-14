const TABS = [
  { id: 'home', label: 'home', href: '#/' },
  { id: 'videos', label: 'videos', href: '#/videos' },
];

export default function Navbar({ page, visible = true }) {
  return (
    <nav
      style={{ opacity: visible ? 1 : 0 }}
      className="fixed top-5 right-6 sm:right-10 z-40 flex items-center gap-6 transition-opacity duration-500"
    >
      {TABS.map((t) => (
        <a
          key={t.id}
          href={t.href}
          className={`relative text-xs tracking-[0.2em] uppercase transition-colors duration-300 group ${
            page === t.id ? 'text-white' : 'text-[#666] hover:text-white'
          }`}
        >
          {t.label}
          <span
            className={`absolute -bottom-1 left-0 h-px bg-accent transition-all duration-300 ${
              page === t.id ? 'w-full' : 'w-0 group-hover:w-full'
            }`}
          />
        </a>
      ))}
    </nav>
  );
}
