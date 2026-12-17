import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, Check, ChevronDown, Globe, Menu, X } from "lucide-react";
import { navigation } from "../../data/siteContent";
import { SUPPORTED_LOCALES, useI18n, type Locale } from "../../lib/i18n";

function BrandMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <rect x="0.5" y="0.5" width="21" height="21" rx="3" fill="#0D1014" stroke="#333C48" />
      <circle cx="11" cy="11" r="2.2" fill="#F5B04A" />
      <ellipse cx="11" cy="11" rx="7" ry="3" fill="none" stroke="#67717E" transform="rotate(-28 11 11)" />
      <circle cx="17.1" cy="8.2" r="1.1" fill="#4BD3A0" />
    </svg>
  );
}

function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeOption =
    SUPPORTED_LOCALES.find((item) => item.code === locale) ?? SUPPORTED_LOCALES[0];

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleSelect = (code: Locale) => {
    setLocale(code);
    setMenuOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={menuOpen}
        aria-label={t("Switch language")}
        className="flex h-9 items-center gap-1.5 rounded-control border border-vm-line px-2.5 font-mono text-[11px] text-vm-dim transition-colors duration-150 hover:border-vm-line-strong hover:text-vm-ink"
      >
        <Globe size={12} className="text-vm-faint" aria-hidden="true" />
        <span>{activeOption.label}</span>
        <ChevronDown
          size={11}
          strokeWidth={2.4}
          className={`transition-transform duration-150 ${menuOpen ? "rotate-180" : ""}`}
        />
      </button>

      {menuOpen && (
        <ul
          role="listbox"
          aria-label={t("Select language")}
          className="absolute right-0 z-50 mt-1.5 min-w-[120px] rounded-panel border border-vm-line bg-vm-panel py-1 shadow-elevation-raised"
        >
          {SUPPORTED_LOCALES.map((option) => {
            const selected = option.code === locale;
            return (
              <li key={option.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.code)}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12px] transition-colors duration-150 hover:bg-vm-raised hover:text-vm-ink ${
                    selected ? "text-vm-signal" : "text-vm-dim"
                  }`}
                >
                  <span>{option.label}</span>
                  {selected && <Check size={12} className="shrink-0 text-vm-signal" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t } = useI18n();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled
          ? "border-vm-line bg-vm-base/[0.94] backdrop-blur"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 md:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span
            data-font-role="brand-short-title"
            className="text-[18px] text-vm-ink md:text-[20px]"
          >
            MagnetarVM
          </span>
        </Link>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary">
          {navigation.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                `text-[13px] transition-colors duration-150 hover:text-vm-ink ${
                  isActive ? "text-vm-ink" : "text-vm-dim"
                }`
              }
            >
              {t(item.label)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <LanguageSwitcher />
          <Link
            to="/contact"
            className="hidden items-center gap-1.5 rounded-control bg-vm-signal px-3.5 py-2 text-[13px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep md:inline-flex"
          >
            {t("Book a technical call")}
            <ArrowUpRight size={14} strokeWidth={2.4} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-vm-line text-vm-ink xl:hidden"
            aria-label={open ? t("Close menu") : t("Open menu")}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-vm-line bg-vm-base px-5 pb-16 pt-4 xl:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {navigation.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  `border-b border-vm-line py-4 text-[18px] ${
                    isActive ? "text-vm-signal" : "text-vm-ink"
                  }`
                }
              >
                {t(item.label)}
              </NavLink>
            ))}
            <Link
              to="/contact"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-control bg-vm-signal text-[15px] font-medium text-[#0A0C0F]"
            >
              {t("Book a technical call")}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
