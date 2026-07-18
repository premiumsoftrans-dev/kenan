"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { apiFetchClient, ApiClientError } from "@/lib/api";
import { formatRelative } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  likeCount?: number;
  user?: { id: string; name: string; avatar?: string | null };
  replies?: Comment[];
};

export function CommentSection({ articleId }: { articleId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const list = await apiFetchClient<Comment[]>(`/comments?articleId=${articleId}`);
    if (Array.isArray(list)) setComments(list);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      await apiFetchClient("/comments", {
        method: "POST",
        body: JSON.stringify({ articleId, content: text }),
      });
      setText("");
      await load();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Şərh göndərilmədi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5">
      <h2 className="font-display text-xl font-bold mb-4">Şərhlər</h2>
      {!user ? (
        <p className="text-sm text-[var(--color-muted)] mb-4">
          Şərh yazmaq üçün{" "}
          <Link href="/giris" className="text-primary underline">
            daxil olun
          </Link>
          .
        </p>
      ) : (
        <form onSubmit={submit} className="mb-6 space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Fikrinizi yazın..."
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <Button type="submit" disabled={loading} size="sm">
            {loading ? "Göndərilir..." : "Şərh göndər"}
          </Button>
        </form>
      )}
      <ul className="space-y-4">
        {comments.length === 0 && (
          <li className="text-sm text-[var(--color-muted)]">Hələ şərh yoxdur. İlk şərhi siz yazın!</li>
        )}
        {comments.map((c) => (
          <li key={c.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">{c.user?.name ?? "İstifadəçi"}</span>
              <span className="text-xs text-[var(--color-muted)]">{formatRelative(c.createdAt)}</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed">{c.content}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
