import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PostCard, type PostItem } from "@/components/post-card";
import { FollowButton } from "@/components/follow-button";

export const dynamic = "force-dynamic";

export default async function PublicProfile({
  params
}: {
  params: { username: string };
}) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id,username,display_name,bio,avatar_url,created_at")
    .eq("username", params.username)
    .single();

  if (!profile) notFound();

  const [{ count: followersCount }, { count: followingCount }, { data: posts }] =
    await Promise.all([
      supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("following_id", profile.id),
      supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("follower_id", profile.id),
      supabase
        .from("posts")
        .select(
          "id,title,content,post_type,category,cover_url,media_urls,created_at,profiles(username,display_name,avatar_url),likes(user_id),comments(id)"
        )
        .eq("author_id", profile.id)
        .eq("status", "published")
        .order("created_at", { ascending: false })
    ]);

  let initiallyFollowing = false;
  if (user && user.id !== profile.id) {
    const { data: f } = await supabase
      .from("follows")
      .select("follower_id")
      .eq("follower_id", user.id)
      .eq("following_id", profile.id)
      .maybeSingle();
    initiallyFollowing = !!f;
  }

  return (
    <main className="shell py-14 max-w-3xl">
      <div className="panel p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.display_name || profile.username}
              className="w-16 h-16 rounded-full object-cover border border-line"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-line flex items-center justify-center text-xl font-bold">
              {(profile.display_name || profile.username).slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-black">
              {profile.display_name || profile.username}
            </h1>
            <p className="text-sm text-accent">@{profile.username}</p>
            <p className="text-xs muted mt-2">
              {followersCount ?? 0} seguidores · {followingCount ?? 0} seguindo
            </p>
          </div>
        </div>

        <FollowButton
          targetUserId={profile.id}
          currentUserId={user?.id || null}
          initiallyFollowing={initiallyFollowing}
        />
      </div>

      {profile.bio && (
        <p className="muted mt-5 text-sm leading-7 px-1">{profile.bio}</p>
      )}

      <h2 className="text-xl font-bold mt-10 mb-4">Publicações</h2>
      {posts?.length ? (
        <div className="space-y-4">
          {(posts as unknown as PostItem[]).map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <div className="panel p-6 muted text-sm">
          Nenhuma publicação ainda.
        </div>
      )}
    </main>
  );
}
