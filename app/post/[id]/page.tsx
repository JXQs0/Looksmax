import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PostInteractions } from "@/components/post-interactions";

export const dynamic = "force-dynamic";

export default async function PostDetail({
  params
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: post } = await supabase
    .from("posts")
    .select(
      "id,title,content,post_type,category,cover_url,media_urls,created_at,author_id,profiles(username,display_name,avatar_url),likes(user_id)"
    )
    .eq("id", params.id)
    .single();

  if (!post) notFound();

  const { data: comments } = await supabase
    .from("comments")
    .select("id,content,author_id,created_at,profiles(username,display_name)")
    .eq("post_id", params.id)
    .order("created_at", { ascending: true });

  const profile = post.profiles as unknown as {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  } | null;
  const likes = (post.likes as unknown as { user_id: string }[]) || [];
  const initiallyLiked = !!user && likes.some((l) => l.user_id === user.id);
  const images = [
    ...(post.cover_url ? [post.cover_url] : []),
    ...((post.media_urls as string[]) || [])
  ].filter((v, idx, arr) => v && arr.indexOf(v) === idx);

  return (
    <main className="shell py-14 max-w-3xl">
      <Link href="/community" className="text-sm muted hover:text-white">
        ← Voltar para a comunidade
      </Link>

      <article className="panel p-6 sm:p-8 mt-6">
        <p className="eyebrow">
          {post.post_type === "guide" ? "Guia" : "Publicação"}
          {post.category ? ` · ${post.category}` : ""}
        </p>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight mt-3">
          {post.title}
        </h1>
        <div className="flex items-center gap-2 text-xs muted mt-4">
          {profile?.username ? (
            <Link href={`/u/${profile.username}`} className="text-gray-200 hover:text-accent">
              {profile.display_name || profile.username}
            </Link>
          ) : (
            <span>Membro</span>
          )}
          <span>·</span>
          <span>{new Date(post.created_at).toLocaleDateString("pt-BR")}</span>
        </div>

        {images.length > 0 && (
          <div className="mt-6 space-y-4">
            {images.map((url) => (
              <img
                key={url}
                src={url}
                alt={post.title}
                className="w-full rounded-xl border border-line object-cover max-h-[540px]"
              />
            ))}
          </div>
        )}

        <div className="mt-6 text-base leading-8 text-gray-200 whitespace-pre-wrap">
          {post.content}
        </div>
      </article>

      <PostInteractions
        postId={post.id}
        initialLikes={likes.length}
        initiallyLiked={initiallyLiked}
        initialComments={(comments as unknown as never[]) || []}
        currentUserId={user?.id || null}
      />
    </main>
  );
}
