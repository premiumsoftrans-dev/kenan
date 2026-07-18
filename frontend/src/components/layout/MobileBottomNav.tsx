"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Search,
  FolderOpen,
  User,
  Plus,
  FileText,
  Layout,
  Image,
  Upload,
  Zap,
  Bell,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Ana səhifə", icon: Home },
  { href: "/axtaris", label: "Axtarış", icon: Search },
  { href: "/kateqoriyalar", label: "Kateqoriyalar", icon: FolderOpen },
  { href: "/profil", label: "Profil", icon: User },
];

const fabMenu = [
  { href: "/admin/meqaleler/yeni", label: "Yeni yazı", icon: FileText },
  { href: "/kateqoriyalar", label: "Kateqoriyalar", icon: FolderOpen },
  { href: "/sehifeler/haqqimizda", label: "Səhifələr", icon: Layout },
  { href: "/admin/media", label: "Qalereya", icon: Image },
  { href: "/admin/media", label: "Fayl yüklə", icon: Upload },
  { href: "/giris", label: "Tez giriş", icon: Zap },
  { href: "/profil", label: "Bildirişlər", icon: Bell },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const [fabOpen, setFabOpen] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <AnimatePresence>
        {fabOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/40 md:hidden"
            onClick={() => setFabOpen(false)}
          />
        )}
      </AnimatePresence>

      <nav className="fixed bottom-0 left-0 right-0 z-[70] md:hidden safe-bottom">
        <div className="mx-3 mb-3 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)]/95 glass shadow-2xl shadow-black/10">
          <div className="relative flex items-center justify-around px-2 py-2">
            {navItems.slice(0, 2).map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium",
                    active ? "text-primary" : "text-[var(--color-muted)]"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}

            <div className="flex flex-1 justify-center -mt-8">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setFabOpen(!fabOpen)}
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg shadow-primary/40 ring-4 ring-[var(--bg)]",
                  fabOpen && "rotate-45"
                )}
                aria-label="Əlavə menyusu"
              >
                {fabOpen ? <X className="h-7 w-7" /> : <Plus className="h-7 w-7" />}
              </motion.button>
            </div>

            {navItems.slice(2).map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium",
                    active ? "text-primary" : "text-[var(--color-muted)]"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <AnimatePresence>
          {fabOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-24 left-4 right-4 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-3 shadow-xl md:hidden"
            >
              <p className="px-2 pb-2 text-xs font-semibold text-[var(--color-muted)]">Tez keçidlər</p>
              <div className="grid grid-cols-2 gap-1">
                {fabMenu.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setFabOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-primary/10"
                      >
                        <Icon className="h-4 w-4 text-primary" />
                        {item.label}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
