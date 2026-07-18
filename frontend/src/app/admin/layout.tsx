"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { isAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/Sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || !isAdmin(user))) {
      router.replace("/giris");
    }
  }, [user, loading, router]);

  if (loading || !user || !isAdmin(user)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--color-muted)]">
        Yoxlanılır...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)]">
      <AdminSidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden">{children}</div>
    </div>
  );
}
