"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Testimonial } from "@/lib/types";
import { Star, ChevronDown } from "lucide-react";
import { SectionHeader } from "./ArticleSections";

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <SectionHeader title="Şagird rəyləri" subtitle="İstifadəçilərimiz nə deyir?" />
      <div className="grid gap-6 md:grid-cols-3">
        {items.map((t, i) => (
          <motion.blockquote
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-6"
          >
            <div className="flex gap-0.5 text-accent mb-3">
              {Array.from({ length: t.rating ?? 5 }).map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-sm leading-relaxed text-[var(--color-foreground)]">&ldquo;{t.text}&rdquo;</p>
            <footer className="mt-4 pt-4 border-t border-[var(--color-border)]">
              <p className="font-semibold text-sm">{t.name}</p>
              <p className="text-xs text-[var(--color-muted)]">{t.role}</p>
            </footer>
          </motion.blockquote>
        ))}
      </div>
    </section>
  );
}

const defaultFaqs = [
  {
    question: "EduAz pulsuzdur?",
    answer:
      "Əsas məqalələr və xəbərlər pulsuzdur. Bəzi premium kurslar ödənişlidir; hər kursun səhifəsində qiymət göstərilir.",
  },
  {
    question: "Müəllim kimi məqalə yaza bilərəm?",
    answer:
      "Bəli. Qeydiyyatdan sonra profil və ya admin panel vasitəsilə məqalə təklifi göndərə bilərsiniz. Redaksiya təsdiqindən sonra dərc olunur.",
  },
  {
    question: "Mobil tətbiq varmı?",
    answer:
      "Hal-hazırda veb sayt PWA dəstəyi ilə mobil cihazlarda quraşdırıla bilər. Nativ tətbiqlər planlaşdırılır.",
  },
  {
    question: "Məzmun hansı dildədir?",
    answer: "Bütün interfeys və əsas məzmun Azərbaycan dilindədir.",
  },
];

export function FAQSection({
  faqs,
}: {
  faqs?: { id?: string; question: string; answer: string }[];
}) {
  const items = faqs && faqs.length > 0 ? faqs : defaultFaqs;
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <SectionHeader title="Tez-tez verilən suallar" />
      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={String((item as { id?: string }).id ?? i)}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--card-bg)] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-4 p-4 text-left font-semibold"
            >
              {item.question}
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition ${open === i ? "rotate-180" : ""}`}
              />
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-4 pb-4 text-sm text-[var(--color-muted)] leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}
