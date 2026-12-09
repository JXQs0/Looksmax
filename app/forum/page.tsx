import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { PostCard, type PostItem } from "@/components/post-card";
import { CATEGORIES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Forum({
  searchParams
}: {
  searchParams: { cat?: string };
}) {
  const activeCat = searchParams.cat || "";
  let posts: PostItem[] = [];

  try {
    const supabase = createClient();
    let query = supabase
      .from("posts")
      .select(
        "id,title,content,post_type,category,cover_url,media_urls,created_at,profiles(username,display_name,avatar_url),likes(user_id),comments(id)"
      )
      .eq("status", "published")
      .eq("post_type", "post")
      .order("created_at", { ascending: false })
      .limit(30);

    if (activeCat) {
      query = query.eq("category", activeCat);
    }

    const { data } = await query;
    posts = (data as unknown as PostItem[]) || [];
  } catch {}

  return (
    <main className="shell py-14">
      <SectionTitle
        kicker="Discussões"
        title="Fórum da comunidade"
        description="Converse, tire dúvidas e compartilhe experiências por categoria."
      />

      <div className="panel divide-y divide-line mb-10">
        {CATEGORIES.map((c, i) => (
          <Link
            key={c.slug}
            href={activeCat === c.name ? "/forum" : `/forum?cat=${encodeURIComponent(c.name)}`}
            className="p-5 flex items-center justify-between gap-4 hover:bg-white/[0.02]"
          >
            <div>
              <h2 className={`font-semibold ${activeCat === c.name ? "text-accent" : ""}`}>
                {c.name}
              </h2>
              <p className="muted text-sm mt-1">{c.desc}</p>
            </div>
            <span className="muted text-xs shrink-0">0{i + 1} ↗</span>
          </Link>
        ))}
      </div>

      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold">
          {activeCat ? `Tópicos em ${activeCat}` : "Discussões recentes"}
        </h2>
        <Link href="/create" className="text-sm font-bold text-accent">
          + Novo tópico
        </Link>
      </div>

      {posts.length ? (
        <div className="space-y-4">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <div className="panel p-8 text-center muted text-sm">
          Nenhuma discussão encontrada nesta categoria ainda.
        </div>
      )}
    </main>
  );
}
