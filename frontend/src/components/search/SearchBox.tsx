"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export function SearchBox({ className, defaultValue = "" }: { className?: string; defaultValue?: string }) {
  const router = useRouter();
  return (
    <form
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const q = String(fd.get("q") ?? "");
        router.push(`/axtaris?q=${encodeURIComponent(q)}`);
      }}
    >
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted)]" />
      <Input name="q" defaultValue={defaultValue} className="pl-9" placeholder="Axtarış..." />
    </form>
  );
}
