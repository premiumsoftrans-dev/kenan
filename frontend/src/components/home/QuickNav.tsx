"use client";

import Link from "next/link";
import { BookOpen, GraduationCap, Layers, Search, Newspaper } from "lucide-react";
import { motion } from "framer-motion";

const items = [
  { href: "/meqaleler", label: "Məqalələr", icon: BookOpen, color: "bg-primary/15 text-primary" },
  { href: "/kurslar", label: "Kurslar", icon: GraduationCap, color: "bg-accent/15 text-accent" },
  { href: "/kateqoriyalar", label: "Kateqoriyalar", icon: Layers, color: "bg-emerald-500/15 text-emerald-600" },
  { href: "/tedbirler", label: "Tədbirlər", icon: Newspaper, color: "bg-rose-500/15 text-rose-600" },
  { href: "/axtaris", label: "Axtarış", icon: Search, color: "bg-sky-500/15 text-sky-600" },
];

export function QuickNav() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <h2 className="font-display text-2xl font-bold mb-6">Tez naviqasiya</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div key={item.label} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
              <Link
                href={item.href}
                className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5 transition hover:border-primary/40 hover:shadow-md"
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-semibold text-center">{item.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
