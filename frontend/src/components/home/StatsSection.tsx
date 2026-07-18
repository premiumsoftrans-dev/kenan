"use client";

import { motion } from "framer-motion";
import type { SiteStats } from "@/lib/types";
import { BookOpen, Users, GraduationCap, UserCircle } from "lucide-react";

const icons = [BookOpen, GraduationCap, Users, UserCircle];
const labels = ["Məqalə", "Kurs", "Şagird", "Müəllim"];

export function StatsSection({ stats }: { stats: SiteStats }) {
  const values = [stats.articles, stats.courses, stats.students, stats.teachers];
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
      <div className="rounded-3xl bg-[var(--hero-gradient)] p-8 sm:p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 pattern-dots opacity-20" />
        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((val, i) => {
            const Icon = icons[i];
            return (
              <motion.div
                key={labels[i]}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <Icon className="h-8 w-8 mx-auto text-accent mb-3" />
                <p className="font-display text-3xl sm:text-4xl font-bold">
                  {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                </p>
                <p className="text-teal-100/80 text-sm mt-1">{labels[i]}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
