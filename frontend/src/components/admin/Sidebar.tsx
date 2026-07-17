"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Image,
  Users,
  Settings,
  FileStack,
  Menu,
  GraduationCap,
  BarChart3,
  LogOut,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const items = [
  { href: "/admin", label: "İdarə paneli", icon: LayoutDashboard },
  { href: "/admin/meqaleler", label: "Məqalələr", icon: FileText },
  { href: "/admin/kateqoriyalar", label: "Kateqoriyalar", icon: FolderTree },
  { href: "/admin/media", label: "Media", icon: Image },
  { href: "/admin/istifadeciler", label: "İstifadəçilər", icon: Users },
  { href: "/admin/sehifeler", label: "Səhifələr", icon: FileStack },
  { href: "/admin/menyular", label: "Menyular", icon: Menu },
  { href: "/admin/kurslar", label: "Kurslar", icon: GraduationCap },
  { href: "/admin/analitika", label: "Analitika", icon: BarChart3 },
  { href: "/admin/tenzimlemeler", label: "Tənzimləmələr", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const router = useRouter();

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-[var(--color-border)] bg-[var(--card-bg)] sticky top-0 h-screen">
      <div className="p-4 border-b border-[var(--color-border)]">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-primary"
        >
          <ChevronLeft className="h-4 w-4" />
          Sayta qayıt
        </Link>
        <p className="mt-3 font-display text-lg font-bold text-primary">EduAz</p>
        <p className="text-xs text-[var(--color-muted)]">İdarə paneli</p>
      </div>
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-primary text-white"
                  : "text-[var(--color-muted)] hover:bg-primary/10 hover:text-[var(--color-foreground)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-[var(--color-border)]">
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/giris");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--color-muted)] hover:bg-red-500/10 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" />
          Çıxış
        </button>
      </div>
    </aside>
  );
}
