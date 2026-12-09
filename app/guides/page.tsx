import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { PostCard, type PostItem } from "@/components/post-card";
import { CATEGORIES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Guides({
  searchParams
}: {
  searchParams: { cat?: string };
}) {
  const activeCat = searchParams.cat || "";
  let guides: PostItem[] = [];

  try {
    const supabase = createClient();
    let query = supabase
      .from("posts")
      .select(
        "id,title,content,post_type,category,cover_url,media_urls,created_at,profiles(username,display_name,avatar_url),likes(user_id),comments(id)"
      )
      .eq("status", "published")
      .eq("post_type", "guide")
      .order("created_at", { ascending: false })
      .limit(30);

    if (activeCat) {
      query = query.eq("category", activeCat);
    }

    const { data } = await query;
    guides = (data as unknown as PostItem[]) || [];
  } catch {}

  return (
    <main className="shell py-14">
      <SectionTitle
        kicker="Biblioteca"
        title="Guias para aprender"
        description="Conteúdo organizado por assunto. Filtre por categoria ou publique seu próprio guia."
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {CATEGORIES.slice(0, 6).map((c, i) => {
          const selected = activeCat === c.name;
          return (
            <Link
              key={c.slug}
              href={selected ? "/guides" : `/guides?cat=${encodeURIComponent(c.name)}`}
              className={`panel p-6 min-h-40 transition ${
                selected ? "border-accent" : "hover:border-gray-600"
              }`}
            >
              <p className="eyebrow">CATEGORIA 0{i + 1}</p>
              <h2 className="text-xl font-bold mt-4">{c.name}</h2>
              <p className="muted text-sm leading-6 mt-2">{c.desc}</p>
            </Link>
          );
        })}
      </div>

      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold">
          {activeCat ? `Guias em ${activeCat}` : "Guias publicados"}
        </h2>
        <Link
          href="/create"
          className="text-sm font-bold text-accent hover:underline"
        >
          + Escrever guia
        </Link>
      </div>

      {guides.length ? (
        <div className="space-y-4">
          {guides.map((g) => (
            <PostCard key={g.id} post={g} />
          ))}
        </div>
      ) : (
        <div className="panel p-8 text-center muted text-sm">
          Ainda não há guias publicados nesta categoria.
        </div>
      )}
    </main>
  );
}
