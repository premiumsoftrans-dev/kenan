"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative min-h-[88vh] w-full overflow-hidden flex items-center">
      {/* Full-bleed atmospheric plane */}
      <div className="absolute inset-0 bg-[var(--hero-gradient)]" />
      <div className="absolute inset-0 pattern-dots opacity-25" />
      <motion.div
        aria-hidden
        className="absolute inset-0 opacity-40"
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&q=80)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          mixBlendMode: "overlay",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-teal-950/90 via-teal-900/75 to-teal-800/40" />
      <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
      <div className="absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-primary-light/30 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32 w-full">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight"
          >
            EduAz
          </motion.p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] tracking-tight">
            Bilikləri paylaşın,{" "}
            <span className="text-accent">gələcəyi</span> birlikdə quraq
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-teal-50/90 max-w-xl leading-relaxed">
            Müəllimlər, şagirdlər və valideynlər üçün Azərbaycan dilində müasir təhsil məzmunu,
            kurslar və bloq platforması.
          </p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link href="/meqaleler">
              <Button variant="accent" size="lg" className="gap-2 shadow-lg shadow-orange-500/25">
                Məqalələrə bax
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/kurslar">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 text-white hover:bg-white/10 bg-transparent gap-2"
              >
                <BookOpen className="h-5 w-5" />
                Kursları kəşf et
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
