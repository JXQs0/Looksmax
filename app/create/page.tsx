"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIES } from "@/lib/constants";

export default function CreatePost() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState<"post" | "guide">("post");
  const [category, setCategory] = useState<string>(CATEGORIES[0].name);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login?next=/create");
        return;
      }

      let uploadedUrl: string | null = null;
      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(path, file, { upsert: false });

        if (uploadError) throw uploadError;

        const { data: pub } = supabase.storage.from("media").getPublicUrl(path);
        uploadedUrl = pub.publicUrl;
      }

      const { data: inserted, error: insertError } = await supabase
        .from("posts")
        .insert({
          author_id: user.id,
          title: title.trim(),
          content: content.trim(),
          post_type: postType,
          category,
          cover_url: postType === "guide" ? uploadedUrl : null,
          media_urls: uploadedUrl ? [uploadedUrl] : [],
          status: "published"
        })
        .select("id")
        .single();

      if (insertError) throw insertError;

      router.push(inserted?.id ? `/post/${inserted.id}` : "/community");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao publicar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell py-14 max-w-3xl">
      <p className="eyebrow">Comunidade</p>
      <h1 className="text-4xl font-black tracking-tight mt-3">Criar publicação</h1>
      <p className="muted mt-3">
        Compartilhe uma foto, relato, dúvida ou guia completo sobre estética e cuidados.
      </p>

      <form onSubmit={submit} className="panel p-6 mt-8 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            Tipo de conteúdo
            <select
              value={postType}
              onChange={(e) => setPostType(e.target.value as "post" | "guide")}
              className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3"
            >
              <option value="post">Publicação / Discussão</option>
              <option value="guide">Guia completo</option>
            </select>
          </label>

          <label className="block text-sm">
            Categoria
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3"
            >
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm">
          Título
          <input
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Qual é o assunto?"
            className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent"
          />
        </label>

        <label className="block text-sm">
          Conteúdo
          <textarea
            required
            minLength={10}
            rows={8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escreva sua publicação ou guia..."
            className="mt-2 w-full rounded-xl bg-ink border border-line px-4 py-3 outline-none focus:border-accent resize-y"
          />
        </label>

        <label className="block text-sm">
          Imagem (opcional)
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-ink border border-dashed border-line px-4 py-3">
            <ImagePlus size={18} className="text-accent shrink-0" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs muted w-full"
            />
          </div>
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex justify-end">
          <button
            disabled={busy}
            className="rounded-full bg-accent px-6 py-3 font-bold text-ink disabled:opacity-50"
          >
            {busy ? "Publicando..." : "Publicar"}
          </button>
        </div>
      </form>
    </main>
  );
}
