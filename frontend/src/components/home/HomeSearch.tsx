"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useState } from "react";

export function HomeSearchProminent() {
  const [q, setQ] = useState("");
  const router = useRouter();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/axtaris?q=${encodeURIComponent(q)}`);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="font-display text-2xl font-bold mb-2">Axtarış</h2>
        <p className="text-sm text-[var(--color-muted)] mb-6">Məqalə, kurs və mövzu üzrə axtarın</p>
        <form onSubmit={submit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--color-muted)]" />
            <Input
              className="pl-10"
              placeholder="Məsələn: riyaziyyat, imtahan hazırlığı..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Button type="submit">Axtar</Button>
        </form>
      </div>
    </section>
  );
}
