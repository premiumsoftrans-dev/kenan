"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { User, Settings, BookOpen, Shield } from "lucide-react";

export default function ProfilPage() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div className="mx-auto max-w-lg px-4 py-20 text-center text-[var(--color-muted)]">Yüklənir...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-[var(--color-muted)] mb-6">Profili görmək üçün daxil olun</p>
        <Link href="/giris">
          <Button>Giriş</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--card-bg)] p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <User className="h-8 w-8" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold">{user.name}</h1>
            <p className="text-[var(--color-muted)]">{user.email}</p>
            <p className="text-xs text-primary mt-1 capitalize">Rol: {user.role}</p>
          </div>
        </div>
        <div className="mt-8 grid gap-3">
          <Link href="/meqaleler" className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 hover:border-primary/30">
            <BookOpen className="h-5 w-5 text-primary" />
            Oxuduğum məqalələr
          </Link>
          <Link href="/admin" className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 hover:border-primary/30">
            <Shield className="h-5 w-5 text-primary" />
            İdarəetmə paneli
          </Link>
          <Link href="/admin/tenzimlemeler" className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 hover:border-primary/30">
            <Settings className="h-5 w-5 text-primary" />
            Tənzimləmələr
          </Link>
        </div>
        <Button variant="outline" className="w-full mt-8" onClick={logout}>
          Çıxış et
        </Button>
      </div>
    </div>
  );
}
