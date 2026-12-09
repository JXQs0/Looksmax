"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface CommentItem {
  id: string;
  content: string;
  author_id: string;
  created_at: string;
  profiles?: {
    username: string;
    display_name: string | null;
  } | null;
}

export function PostInteractions({
  postId,
  initialLikes,
  initiallyLiked,
  initialComments,
  currentUserId
}: {
  postId: string;
  initialLikes: number;
  initiallyLiked: boolean;
  initialComments: CommentItem[];
  currentUserId: string | null;
}) {
  const [liked, setLiked] = useState(initiallyLiked);
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function toggleLike() {
    if (!currentUserId) {
      router.push(`/login?next=/post/${postId}`);
      return;
    }
    const supabase = createClient();
    if (liked) {
      setLiked(false);
      setLikesCount((c) => Math.max(0, c - 1));
      await supabase
        .from("likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", currentUserId);
    } else {
      setLiked(true);
      setLikesCount((c) => c + 1);
      await supabase
        .from("likes")
        .insert({ post_id: postId, user_id: currentUserId });
    }
  }

  async function addComment(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUserId) {
      router.push(`/login?next=/post/${postId}`);
      return;
    }
    if (!text.trim()) return;
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("comments")
      .insert({
        post_id: postId,
        author_id: currentUserId,
        content: text.trim()
      })
      .select("id,content,author_id,created_at,profiles(username,display_name)")
      .single();

    if (!error && data) {
      setComments((prev) => [...prev, data as unknown as CommentItem]);
      setText("");
    }
    setBusy(false);
  }

  async function deleteComment(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from("comments").delete().eq("id", id);
    if (!error) {
      setComments((prev) => prev.filter((c) => c.id !== id));
    }
  }

  return (
    <div className="mt-8 space-y-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggleLike}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
            liked
              ? "border-accent bg-accent text-ink"
              : "border-line text-gray-300 hover:border-gray-500"
          }`}
        >
          <Heart size={16} /> {likesCount} {likesCount === 1 ? "curtida" : "curtidas"}
        </button>
      </div>

      <section className="panel p-6">
        <h2 className="text-lg font-bold mb-4">
          Comentários ({comments.length})
        </h2>

        <form onSubmit={addComment} className="space-y-3 mb-6">
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              currentUserId
                ? "Escreva um comentário..."
                : "Entre na sua conta para comentar..."
            }
            className="w-full rounded-xl bg-ink border border-line px-4 py-3 text-sm outline-none focus:border-accent"
          />
          <div className="flex justify-end">
            <button
              disabled={busy}
              className="rounded-full bg-accent px-5 py-2 text-sm font-bold text-ink disabled:opacity-50"
            >
              {busy ? "Enviando..." : "Comentar"}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {comments.map((c) => (
            <div key={c.id} className="border-t border-line pt-4">
              <div className="flex items-center justify-between text-xs muted">
                <span>
                  {c.profiles?.display_name || c.profiles?.username || "Membro"} ·{" "}
                  {new Date(c.created_at).toLocaleDateString("pt-BR")}
                </span>
                {currentUserId === c.author_id && (
                  <button
                    type="button"
                    onClick={() => deleteComment(c.id)}
                    className="text-red-400 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 size={13} /> Excluir
                  </button>
                )}
              </div>
              <p className="mt-2 text-sm leading-6 whitespace-pre-wrap">{c.content}</p>
            </div>
          ))}
          {!comments.length && (
            <p className="text-sm muted">Nenhum comentário ainda. Seja o primeiro!</p>
          )}
        </div>
      </section>
    </div>
  );
}
