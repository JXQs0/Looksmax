import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { PostCard, type PostItem } from "@/components/post-card";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Community() {
  let posts: PostItem[] = [];
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("posts")
      .select(
        "id,title,content,post_type,category,cover_url,media_urls,created_at,profiles(username,display_name,avatar_url),likes(user_id),comments(id)"
      )
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(30);
    posts = (data as unknown as PostItem[]) || [];
  } catch {}

  return (
    <main className="shell py-14">
      <SectionTitle
        kicker="Comunidade"
        title="O que está acontecendo"
        description="Fotos, dúvidas, progresso e experiências compartilhadas pela comunidade."
      />
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm muted">
          {posts.length ? `${posts.length} publicações recentes` : "Feed da comunidade"}
        </span>
        <Link
          href="/create"
          className="bg-accent text-ink rounded-full px-4 py-2 text-sm font-bold"
        >
          + Nova publicação
        </Link>
      </div>

      {posts.length ? (
        <div className="space-y-4">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <div className="panel p-8 text-center">
          <p className="text-lg font-semibold">O feed está começando agora.</p>
          <p className="muted mt-2 text-sm">
            Quando as primeiras pessoas publicarem, os posts vão aparecer aqui.
          </p>
          <Link
            href="/create"
            className="inline-block mt-5 text-accent text-sm font-bold"
          >
            Seja uma das primeiras pessoas a publicar ↗
          </Link>
        </div>
      )}
    </main>
  );
}
