"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/admin/DataTable";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { apiFetchClient } from "@/lib/api";
import { slugify } from "@/lib/utils";
import type { Category, PaginatedResponse } from "@/lib/types";

export default function AdminKateqoriyalarPage() {
  const [name, setName] = useState("");
  const [rows, setRows] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await apiFetchClient<PaginatedResponse<Category> | Category[]>("/categories?limit=100");
    if (res) setRows(Array.isArray(res) ? res : res.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await apiFetchClient("/categories", {
      method: "POST",
      body: JSON.stringify({
        name: name.trim(),
        slug: slugify(name.trim()),
        isVisible: true,
      }),
    });
    setName("");
    await load();
  };

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <h1 className="font-display text-2xl font-bold">Kateqoriyalar</h1>
      <form className="flex flex-wrap gap-3 max-w-lg" onSubmit={add}>
        <Input
          placeholder="Yeni kateqoriya adı"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit" size="sm">
          Əlavə et
        </Button>
      </form>
      <p className="text-sm text-[var(--color-muted)]">
        {loading ? "Yüklənir..." : `${rows.length} kateqoriya`}
      </p>
      <DataTable
        keyField="id"
        data={rows.map((c) => ({
          id: c.id,
          ad: c.name,
          slug: c.slug,
          say: c._count?.articles ?? c.postCount ?? 0,
        }))}
        columns={[
          { key: "ad", label: "Ad" },
          { key: "slug", label: "Slug" },
          { key: "say", label: "Məqalə sayı" },
        ]}
      />
    </div>
  );
}
