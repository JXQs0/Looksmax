"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);

    try {
      const supabase = createClient();
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = params.get("next") || "/community";
      } else {
        const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: cleanUsername || undefined,
              display_name: username.trim() || undefined
            }
          }
        });
        if (error) throw error;
        if (data.session) {
          window.location.href = params.get("next") || "/community";
        } else {
          setMessage("Conta criada! Verifique seu e-mail para confirmar o cadastro.");
        }
      }
    } catch (err: unknown) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : "Não foi possível concluir.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell py-16 max-w-lg">
      <p className="eyebrow">Sua comunidade começa aqui</p>
      <h1 className="text-4xl font-black tracking-tight mt-3">
        {mode === "in" ? "Entrar" : "Criar conta"}
      </h1>
      <p className="muted mt-3">Acompanhe discussões, publique fotos e compartilhe guias.</p>

      <form onSubmit={submit} className="panel p-6 mt-8 space-y-4">
        {mode === "up" && (
          <label className="block text-sm">
            Nome de usuário
            <input
              required
              minLength={3}
              maxLength={24}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ex: lucas_cv"
              className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent"
            />
          </label>
        )}

        <label className="block text-sm">
          E-mail
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent"
          />
        </label>

        <label className="block text-sm">
          Senha
          <input
            required
            minLength={8}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent"
          />
        </label>

        <button
          disabled={busy}
          className="w-full rounded-full bg-accent text-ink font-bold py-3 disabled:opacity-50"
        >
          {busy ? "Aguarde..." : mode === "in" ? "Entrar" : "Criar conta"}
        </button>

        {message && (
          <p className={`text-sm ${isError ? "text-red-400" : "text-accent"}`}>
            {message}
          </p>
        )}

        <p className="text-sm muted text-center">
          {mode === "in" ? "Ainda não tem conta?" : "Já tem uma conta?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "in" ? "up" : "in");
              setMessage("");
              setIsError(false);
            }}
            className="text-white underline underline-offset-4"
          >
            {mode === "in" ? "Cadastre-se" : "Entrar"}
          </button>
        </p>
      </form>

      <p className="text-xs muted mt-5">
        Ao criar uma conta, você concorda em respeitar as regras da comunidade.
        Não publique dados pessoais de terceiros nem conteúdo sem autorização.
      </p>
      <Link href="/" className="inline-block mt-6 text-sm muted">
        ← Voltar ao início
      </Link>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="shell py-16 muted">Carregando...</div>}>
      <LoginForm />
    </Suspense>
  );
}
