"use client";

import { useRef } from "react";
import { Bold, Italic, List, Link as LinkIcon, Heading2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Məzmunu yazın...",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const wrap = (before: string, after: string) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
  };

  const tools = [
    { icon: Bold, action: () => wrap("**", "**"), label: "Qalın" },
    { icon: Italic, action: () => wrap("*", "*"), label: "Maili" },
    { icon: Heading2, action: () => wrap("\n## ", "\n"), label: "Başlıq" },
    { icon: List, action: () => wrap("\n- ", "\n"), label: "Siyahı" },
    { icon: LinkIcon, action: () => wrap("[", "](url)"), label: "Link" },
  ];

  return (
    <div className={cn("rounded-xl border border-[var(--color-border)] overflow-hidden", className)}>
      <div className="flex flex-wrap gap-1 border-b border-[var(--color-border)] bg-[var(--color-surface)] p-2">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.label}
              type="button"
              onClick={t.action}
              className="rounded-lg p-2 hover:bg-primary/10 text-[var(--color-muted)]"
              title={t.label}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={12}
        className="w-full resize-y bg-[var(--card-bg)] p-4 text-sm outline-none min-h-[200px]"
      />
    </div>
  );
}
