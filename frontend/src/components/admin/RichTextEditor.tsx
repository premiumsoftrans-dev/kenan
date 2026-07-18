"use client";

import { useEffect, useRef, useCallback } from "react";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Link as LinkIcon,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Code,
  Quote,
  Youtube,
  Underline,
  Undo,
  Redo,
} from "lucide-react";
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
  const ref = useRef<HTMLDivElement>(null);
  const lastValue = useRef(value);

  useEffect(() => {
    if (ref.current && value !== lastValue.current && document.activeElement !== ref.current) {
      ref.current.innerHTML = value || "";
      lastValue.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (ref.current && !ref.current.innerHTML && value) {
      ref.current.innerHTML = value;
    }
    // Mount-only: hydrate editor from initial value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = useCallback(() => {
    if (!ref.current) return;
    const html = ref.current.innerHTML;
    lastValue.current = html;
    onChange(html);
  }, [onChange]);

  const exec = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const insertLink = () => {
    const url = window.prompt("Link URL-i daxil edin:", "https://");
    if (url) exec("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt("Şəkil URL-i:", "https://");
    if (url) exec("insertImage", url);
  };

  const insertYoutube = () => {
    const url = window.prompt("YouTube linki və ya video ID:", "");
    if (!url || !ref.current) return;
    const idMatch = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || url.match(/^([\w-]{11})$/);
    const id = idMatch?.[1];
    if (!id) return;
    const html = `<div class="video-embed" style="position:relative;padding-bottom:56.25%;height:0;margin:1rem 0"><iframe src="https://www.youtube.com/embed/${id}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allowfullscreen></iframe></div><p><br/></p>`;
    document.execCommand("insertHTML", false, html);
    emit();
  };

  const insertCode = () => {
    const code = window.prompt("Kod bloku:", "");
    if (!code) return;
    const escaped = code.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    document.execCommand(
      "insertHTML",
      false,
      `<pre style="background:#0f172a;color:#e2e8f0;padding:1rem;border-radius:0.75rem;overflow:auto"><code>${escaped}</code></pre><p><br/></p>`
    );
    emit();
  };

  const tools = [
    { icon: Undo, action: () => exec("undo"), label: "Geri al" },
    { icon: Redo, action: () => exec("redo"), label: "Təkrarla" },
    { icon: Bold, action: () => exec("bold"), label: "Qalın" },
    { icon: Italic, action: () => exec("italic"), label: "Maili" },
    { icon: Underline, action: () => exec("underline"), label: "Altıxətli" },
    { icon: Heading2, action: () => exec("formatBlock", "h2"), label: "H2" },
    { icon: Heading3, action: () => exec("formatBlock", "h3"), label: "H3" },
    { icon: List, action: () => exec("insertUnorderedList"), label: "Siyahı" },
    { icon: ListOrdered, action: () => exec("insertOrderedList"), label: "Nömrəli" },
    { icon: Quote, action: () => exec("formatBlock", "blockquote"), label: "Sitat" },
    { icon: LinkIcon, action: insertLink, label: "Link" },
    { icon: ImageIcon, action: insertImage, label: "Şəkil" },
    { icon: Youtube, action: insertYoutube, label: "YouTube" },
    { icon: Code, action: insertCode, label: "Kod" },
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
              onMouseDown={(e) => e.preventDefault()}
              onClick={t.action}
              className="rounded-lg p-2 hover:bg-primary/10 text-[var(--color-muted)]"
              title={t.label}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        data-placeholder={placeholder}
        className={cn(
          "prose-az min-h-[220px] max-h-[480px] overflow-y-auto bg-[var(--card-bg)] p-4 text-sm outline-none",
          "empty:before:content-[attr(data-placeholder)] empty:before:text-[var(--color-muted)] empty:before:pointer-events-none",
          "[&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-4",
          "[&_h3]:font-semibold [&_h3]:text-lg [&_h3]:mt-3",
          "[&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic",
          "[&_a]:text-primary [&_img]:rounded-xl [&_img]:max-w-full"
        )}
      />
    </div>
  );
}
