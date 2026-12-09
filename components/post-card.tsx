import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";

export interface PostItem {
  id: string;
  title: string;
  content: string;
  post_type: "post" | "guide";
  category: string | null;
  cover_url: string | null;
  media_urls: string[] | null;
  created_at: string;
  profiles?: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  } | null;
  likes?: { user_id: string }[];
  comments?: { id: string }[];
}

export function PostCard({ post }: { post: PostItem }) {
  const authorName =
    post.profiles?.display_name || post.profiles?.username || "Membro";
  const username = post.profiles?.username;
  const firstImage = post.cover_url || post.media_urls?.[0] || null;
  const likesCount = post.likes?.length ?? 0;
  const commentsCount = post.comments?.length ?? 0;

  return (
    <article className="panel p-5 sm:p-6 transition hover:border-gray-600">
      <div className="flex items-center justify-between gap-3 text-xs muted">
        <div className="flex items-center gap-2 min-w-0">
          {post.profiles?.avatar_url ? (
            <img
              src={post.profiles.avatar_url}
              alt={authorName}
              className="w-6 h-6 rounded-full object-cover border border-line"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-line flex items-center justify-center text-[10px] font-bold text-white">
              {authorName.slice(0, 1).toUpperCase()}
            </div>
          )}
          {username ? (
            <Link href={`/u/${username}`} className="text-gray-200 hover:text-accent truncate">
              {authorName}
            </Link>
          ) : (
            <span className="text-gray-200 truncate">{authorName}</span>
          )}
          <span>·</span>
          <span>{new Date(post.created_at).toLocaleDateString("pt-BR")}</span>
        </div>

        <span className="eyebrow shrink-0">
          {post.post_type === "guide" ? "Guia" : "Post"}
          {post.category ? ` · ${post.category}` : ""}
        </span>
      </div>

      <Link href={`/post/${post.id}`} className="block mt-3 group">
        <h2 className="font-bold text-xl group-hover:text-accent transition">
          {post.title}
        </h2>
        <p className="muted mt-2 leading-7 line-clamp-4 whitespace-pre-wrap">
          {post.content}
        </p>
      </Link>

      {firstImage && (
        <Link href={`/post/${post.id}`} className="block mt-4 overflow-hidden rounded-xl border border-line">
          <img
            src={firstImage}
            alt={post.title}
            className="w-full max-h-96 object-cover"
          />
        </Link>
      )}

      <div className="mt-4 pt-4 border-t border-line flex items-center gap-5 text-xs muted">
        <Link href={`/post/${post.id}`} className="inline-flex items-center gap-1.5 hover:text-accent">
          <Heart size={14} /> {likesCount}
        </Link>
        <Link href={`/post/${post.id}`} className="inline-flex items-center gap-1.5 hover:text-accent">
          <MessageCircle size={14} /> {commentsCount}
        </Link>
      </div>
    </article>
  );
}
