"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Article } from "@/lib/types";

export function ImageSlider({ articles }: { articles: Article[] }) {
  const slides = articles.filter((a) => a.isFeatured).slice(0, 5);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (!slides.length) return null;
  const current = slides[index];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 -mt-8 relative z-20">
      <div className="relative overflow-hidden rounded-3xl border border-[var(--color-border)] shadow-2xl aspect-[21/9] min-h-[200px] bg-slate-900">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
            <Image
              src={current.featuredImage!}
              alt={current.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
              <Link href={`/meqaleler/${current.slug}`}>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white max-w-2xl hover:text-accent transition">
                  {current.title}
                </h2>
              </Link>
              <p className="mt-2 text-white/80 line-clamp-2 max-w-xl">{current.excerpt}</p>
            </div>
          </motion.div>
        </AnimatePresence>
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
              aria-label="Əvvəlki"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % slides.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
              aria-label="Növbəti"
            >
              <ChevronRight />
            </button>
            <div className="absolute bottom-4 right-6 flex gap-1.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-accent" : "w-1.5 bg-white/50"}`}
                  aria-label={`Slayd ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
