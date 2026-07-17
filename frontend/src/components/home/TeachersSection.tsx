import Image from "next/image";
import type { Author } from "@/lib/types";
import { SectionHeader } from "./ArticleSections";

export function TeachersSection({ authors }: { authors: Author[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <SectionHeader title="Müəllimlər və müəlliflər" subtitle="Platformamızın təcrübəli təhsil mütəxəssisləri" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {authors.map((author) => (
          <div
            key={author.id}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-6 text-center"
          >
            <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full ring-4 ring-primary/20">
              <Image
                src={author.avatar ?? "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200"}
                alt={author.name}
                fill
                className="object-cover"
              />
            </div>
            <h3 className="mt-4 font-display font-semibold">{author.name}</h3>
            {author.title && <p className="text-sm text-primary">{author.title}</p>}
            {author.bio && <p className="mt-2 text-xs text-[var(--color-muted)]">{author.bio}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
