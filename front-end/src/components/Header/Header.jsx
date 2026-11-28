import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [term, setTerm] = useState("");
  const navigate = useNavigate();

  const [logoError, setLogoError] = useState(false);
  const logoSrc = "/logo.png";

  const displayName = user?.nome ?? user?.name ?? "Usuário";
  const avatarSrc = user?.avatarUrl ?? user?.avatar ?? null;
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "US";

  useEffect(() => {
    function onDocClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const submitSearch = (e) => {
    if (e) e.preventDefault();
    const q = (term || "").trim();
    if (!q) {
      navigate("/");
      if (mobileOpen) setMobileOpen(false);
      setTerm("");
      return;
    }
    navigate(`/?q=${encodeURIComponent(q)}`);
    setTerm("");
    if (mobileOpen) setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-3">
              {!logoError ? (
                <img
                  src={logoSrc}
                  alt="Feira Solidária"
                  className="h-10 w-auto object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="rounded-2xl px-3 py-1 bg-gradient-to-r from-rose-400 to-amber-400 text-white font-semibold">
                  Feira Solidária
                </div>
              )}
              <span className="sr-only">Feira Solidária — Conectando vizinhanças</span>
            </Link>
          </div>

          <div className="hidden md:flex md:flex-1 md:justify-center">
            <div className="w-full max-w-xl">
              <form onSubmit={submitSearch} className="relative">
                <label htmlFor="header-search" className="sr-only">
                  Pesquisar
                </label>
                <input
                  id="header-search"
                  placeholder="Procure por itens ou bairros..."
                  className="w-full rounded-full border border-slate-200 px-4 py-2 pr-20 shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-200 text-sm"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 rounded-full bg-rose-500 text-white text-sm shadow hover:bg-rose-600 transition"
                  aria-label="Buscar"
                >
                  Buscar
                </button>
              </form>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <nav className="hidden sm:flex items-center gap-4 text-sm text-slate-700">
              <Link to="/" className="hover:underline">
                Explorar
              </Link>
              {user && (
                <Link to="/user" className="hover:underline">
                  Minha Conta
                </Link>
              )}
            </nav>

            <div className="relative" ref={dropdownRef}>
              {user ? (
                <button
                  onClick={() => setIsOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-slate-50 transition"
                  aria-haspopup="true"
                  aria-expanded={isOpen}
                >
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-100"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-xs font-semibold">
                      {initials}
                    </span>
                  )}
                  <span className="hidden sm:inline text-sm text-slate-700">
                    {displayName}
                  </span>
                  <span className="text-slate-400 text-sm">▾</span>
                </button>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    to="/login"
                    className="text-sm text-slate-700 hover:underline"
                  >
                    Entrar
                  </Link>
                  <Link
                    to="/register"
                    className="px-3 py-1 rounded-full bg-rose-500 text-white text-sm shadow hover:bg-rose-600 transition"
                  >
                    Cadastrar
                  </Link>
                </div>
              )}

              {isOpen && user && (
                <div className="absolute right-0 mt-3 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-2 text-sm">
                  <Link
                    to="/user"
                    className="block px-4 py-2 hover:bg-slate-50"
                    onClick={() => setIsOpen(false)}
                  >
                    Perfil
                  </Link>
                  <Link
                    to="/ChangePassword"
                    className="block px-4 py-2 hover:bg-slate-50"
                    onClick={() => setIsOpen(false)}
                  >
                    Alterar Senha
                  </Link>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      logout();
                    }}
                    className="w-full text-left block px-4 py-2 text-rose-600 font-medium hover:bg-slate-50"
                  >
                    Sair
                  </button>
                </div>
              )}
            </div>

            <button
              className="sm:hidden p-2 rounded-md hover:bg-slate-100"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir menu"
            >
              <svg
                className="w-6 h-6 text-slate-700"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {mobileOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 8h16M4 16h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white/95 backdrop-blur">
          <div className="px-4 py-3 flex flex-col gap-2">
            <form onSubmit={submitSearch} className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Pesquisar"
                placeholder="Buscar itens..."
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-rose-500 text-white text-sm"
              >
                Buscar
              </button>
            </form>

            <Link to="/" className="py-2 text-sm text-slate-700" onClick={() => setMobileOpen(false)}>
              Explorar
            </Link>

            {user ? (
              <>
                <Link to="/user" className="py-2 text-sm text-slate-700" onClick={() => setMobileOpen(false)}>
                  Perfil
                </Link>
                <Link to="/ChangePassword" className="py-2 text-sm text-slate-700" onClick={() => setMobileOpen(false)}>
                  Alterar Senha
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="py-2 text-left text-sm text-rose-600 font-medium"
                >
                  Sair
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  to="/login"
                  className="flex-1 py-2 text-center border border-slate-200 rounded-lg text-sm"
                  onClick={() => setMobileOpen(false)}
                >
                  Entrar
                </Link>
                <Link
                  to="/register"
                  className="flex-1 py-2 text-center rounded-lg bg-rose-500 text-white text-sm"
                  onClick={() => setMobileOpen(false)}
                >
                  Cadastrar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
