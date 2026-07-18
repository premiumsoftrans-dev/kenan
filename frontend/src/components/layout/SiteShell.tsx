"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { ReadingProgress } from "@/components/articles/ReadingProgress";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <ReadingProgress />
      <Header />
      <main>{children}</main>
      <Footer />
      <MobileBottomNav />
      <CookieConsent />
    </>
  );
}
