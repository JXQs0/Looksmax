"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        router.push("/login?next=/profile");
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("username,display_name,bio,avatar_url")
        .eq("id", user.id)
        .single();

      if (data) {
        setUsername(data.username || "");
        setDisplayName(data.display_name || "");
        setBio(data.bio || "");
        setAvatarUrl(data.avatar_url || null);
      }
      setLoading(false);
    });
  }, [router]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");

    try {
      const supabase = createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!user) return;

      let nextAvatar = avatarUrl;
      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/avatar-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("media")
          .upload(path, file, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("media").getPublicUrl(path);
        nextAvatar = pub.publicUrl;
        setAvatarUrl(nextAvatar);
      }

      const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
      const { error } = await supabase
        .from("profiles")
        .update({
          username: cleanUsername,
          display_name: displayName.trim(),
          bio: bio.trim(),
          avatar_url: nextAvatar
        })
        .eq("id", user.id);

      if (error) throw error;
      setMsg("Perfil atualizado com sucesso.");
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (loading) {
    return <main className="shell py-14 muted">Carregando perfil...</main>;
  }

  return (
    <main className="shell py-14 max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Sua conta</p>
          <h1 className="text-3xl font-black mt-2">Editar perfil</h1>
        </div>
        {username && (
          <Link href={`/u/${username}`} className="text-sm text-accent hover:underline">
            Ver perfil público ↗
          </Link>
        )}
      </div>

      <form onSubmit={save} className="panel p-6 mt-8 space-y-5">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName || username}
              className="w-16 h-16 rounded-full object-cover border border-line"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-line flex items-center justify-center text-xl font-bold">
              {(displayName || username || "M").slice(0, 1).toUpperCase()}
            </div>
          )}
          <label className="text-xs muted">
            Foto de perfil
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block mt-1 text-xs"
            />
          </label>
        </div>

        <label className="block text-sm">
          Nome de usuário (@)
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent"
          />
        </label>

        <label className="block text-sm">
          Nome de exibição
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent"
          />
        </label>

        <label className="block text-sm">
          Biografia
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Fale um pouco sobre seus interesses e rotina..."
            className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent"
          />
        </label>

        {msg && <p className="text-sm text-accent">{msg}</p>}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={logout}
            className="text-sm text-red-400 hover:underline"
          >
            Sair da conta
          </button>
          <button
            disabled={busy}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-bold text-ink disabled:opacity-50"
          >
            {busy ? "Salvando..." : "Salvar perfil"}
          </button>
        </div>
      </form>
    </main>
  );
}
