import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Discover() {
  let members: {
    id: string;
    username: string;
    display_name: string | null;
    bio: string | null;
    avatar_url: string | null;
  }[] = [];

  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("profiles")
      .select("id,username,display_name,bio,avatar_url")
      .order("created_at", { ascending: false })
      .limit(24);
    members = data || [];
  } catch {}

  return (
    <main className="shell py-14">
      <SectionTitle
        kicker="Descobrir"
        title="Membros da comunidade"
        description="Conheça pessoas que compartilham guias, rotinas e experiências no looksmax.cv."
      />

      {members.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m) => (
            <Link
              key={m.id}
              href={`/u/${m.username}`}
              className="panel p-5 hover:border-accent transition flex items-start gap-4"
            >
              {m.avatar_url ? (
                <img
                  src={m.avatar_url}
                  alt={m.display_name || m.username}
                  className="w-12 h-12 rounded-full object-cover border border-line shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-line flex items-center justify-center font-bold shrink-0">
                  {(m.display_name || m.username).slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-bold truncate">{m.display_name || m.username}</p>
                <p className="text-xs text-accent">@{m.username}</p>
                <p className="muted text-xs mt-2 line-clamp-2">
                  {m.bio || "Membro da comunidade looksmax.cv"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="panel p-8 text-center muted text-sm">
          Ainda não há perfis cadastrados. Crie sua conta para aparecer aqui!
        </div>
      )}
    </main>
  );
}
