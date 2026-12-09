import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { PostCard, type PostItem } from "@/components/post-card";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const q = (searchParams.q || "").trim();
  let posts: PostItem[] = [];
  let users: { id: string; username: string; display_name: string | null; bio: string | null }[] = [];

  if (q) {
    try {
      const supabase = createClient();
      const { data: postData } = await supabase
        .from("posts")
        .select(
          "id,title,content,post_type,category,cover_url,media_urls,created_at,profiles(username,display_name,avatar_url),likes(user_id),comments(id)"
        )
        .eq("status", "published")
        .or(`title.ilike.%${q}%,content.ilike.%${q}%`)
        .order("created_at", { ascending: false })
        .limit(20);
      posts = (postData as unknown as PostItem[]) || [];

      const { data: userData } = await supabase
        .from("profiles")
        .select("id,username,display_name,bio")
        .or(`username.ilike.%${q}%,display_name.ilike.%${q}%`)
        .limit(10);
      users = userData || [];
    } catch {}
  }

  return (
    <main className="shell py-14">
      <SectionTitle
        kicker="Busca"
        title="Pesquisar"
        description="Encontre guias, publicações, discussões e membros do looksmax.cv."
      />

      <form action="/search" method="GET" className="panel p-3 flex gap-3 mb-8">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por skincare, corte de cabelo, usuário..."
          className="bg-transparent outline-none flex-1 px-2 text-sm"
        />
        <button className="rounded-full bg-accent text-ink px-5 py-2 text-sm font-bold">
          Buscar
        </button>
      </form>

      {q && (
        <div className="space-y-8">
          {users.length > 0 && (
            <section>
              <h2 className="text-lg font-bold mb-3">Membros</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {users.map((u) => (
                  <Link key={u.id} href={`/u/${u.username}`} className="panel p-4 hover:border-accent">
                    <p className="font-bold">{u.display_name || u.username}</p>
                    <p className="text-xs text-accent">@{u.username}</p>
                    {u.bio && <p className="muted text-xs mt-2 line-clamp-2">{u.bio}</p>}
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-lg font-bold mb-3">Publicações ({posts.length})</h2>
            {posts.length ? (
              <div className="space-y-4">
                {posts.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            ) : (
              <div className="panel p-6 muted text-sm">
                Nenhuma publicação encontrada para &quot;{q}&quot;.
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
