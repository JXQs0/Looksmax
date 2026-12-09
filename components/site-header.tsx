"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Menu, X, Plus, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const navLinks = [
  { href: "/community", label: "Comunidade" },
  { href: "/guides", label: "Guias" },
  { href: "/forum", label: "Fórum" },
  { href: "/discover", label: "Descobrir" }
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setLoggedIn(!!data.user);
    });
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur-xl">
      <div className="shell h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="text-xl sm:text-2xl font-black tracking-[-.07em]">
          looksmax<span className="text-accent">.cv</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-gray-300">
          {navLinks.map((item) => (
            <Link key={item.href} className="hover:text-accent" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/search"
            aria-label="Buscar"
            className="p-2 text-muted hover:text-white"
          >
            <Search size={19} />
          </Link>

          {loggedIn ? (
            <Link
              href="/profile"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm text-gray-300 hover:text-white"
            >
              <User size={16} /> Perfil
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden sm:block text-sm text-gray-300 hover:text-white"
            >
              Entrar
            </Link>
          )}

          <Link
            href={loggedIn ? "/create" : "/login?next=/create"}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-ink hover:brightness-105"
          >
            <Plus size={15} /> Publicar
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden p-2 text-muted hover:text-white"
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-line bg-ink px-5 py-4 space-y-3">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-1.5 text-sm text-gray-200 hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-line">
            {loggedIn ? (
              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className="block py-1.5 text-sm text-accent font-semibold"
              >
                Meu perfil
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block py-1.5 text-sm text-accent font-semibold"
              >
                Entrar / Criar conta
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
