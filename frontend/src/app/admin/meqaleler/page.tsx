"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Plus, Trash2 } from "lucide-react";
import { apiFetchClient } from "@/lib/api";
import type { Article, PaginatedResponse } from "@/lib/types";

export default function AdminMeqalelerPage() {
  const [rows, setRows] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetchClient<PaginatedResponse<Article> | Article[]>(
        "/articles?limit=100"
      );
      if (!res) {
        setError("Məlumat yüklənmədi. Giriş etdiyinizdən əmin olun.");
        setRows([]);
        return;
      }
      setRows(Array.isArray(res) ? res : res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!confirm("Məqaləni silmək istəyirsiniz?")) return;
    await apiFetchClient(`/articles/${id}`, { method: "DELETE" });
    setRows((prev) => prev.filter((a) => a.id !== id));
  };

  const statusLabel = (s?: string) => {
    switch (s) {
      case "PUBLISHED":
        return "Dərc olunub";
      case "DRAFT":
        return "Qaralama";
      case "SCHEDULED":
        return "Planlaşdırılıb";
      case "ARCHIVED":
        return "Arxiv";
      default:
        return s ?? "—";
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Məqalələr</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            {loading ? "Yüklənir..." : `${rows.length} məqalə`}
          </p>
        </div>
        <Link href="/admin/meqaleler/yeni">
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Yeni məqalə
          </Button>
        </Link>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <DataTable
        keyField="id"
        data={rows.map((a) => ({
          id: a.id,
          basliq: a.title,
          status: a.status ?? "DRAFT",
          baxis: a.viewCount ?? 0,
          slug: a.slug,
        }))}
        columns={[
          { key: "basliq", label: "Başlıq" },
          {
            key: "status",
            label: "Status",
            render: (row) => (
              <Badge variant={row.status === "PUBLISHED" ? "default" : "outline"}>
                {statusLabel(row.status)}
              </Badge>
            ),
          },
          { key: "baxis", label: "Baxış" },
          {
            key: "slug",
            label: "Əməliyyat",
            render: (row) => (
              <div className="flex items-center gap-3">
                <Link
                  href={`/admin/meqaleler/${row.id}`}
                  className="text-primary text-sm font-medium hover:underline"
                >
                  Redaktə
                </Link>
                <button
                  type="button"
                  onClick={() => remove(row.id)}
                  className="text-red-500 hover:text-red-600"
                  aria-label="Sil"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
