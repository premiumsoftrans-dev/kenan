"use client";

import Link from "next/link";
import type { Announcement } from "@/lib/types";

export function AnnouncementSlider({ items }: { items: Announcement[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="border-y border-primary/20 bg-primary/5 overflow-hidden">
      <div className="flex animate-marquee whitespace-nowrap py-2.5">
        {doubled.map((item, i) => (
          <span key={`${item.id}-${i}`} className="mx-8 text-sm font-medium text-primary-dark dark:text-primary-light">
            {item.link ? (
              <Link href={item.link} className="hover:underline">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
