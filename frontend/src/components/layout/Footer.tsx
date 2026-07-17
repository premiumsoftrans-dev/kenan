"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Mail, MapPin } from "lucide-react";

const footerLinks = {
  platforma: [
    { href: "/meqaleler", label: "Məqalələr" },
    { href: "/kurslar", label: "Kurslar" },
    { href: "/kateqoriyalar", label: "Kateqoriyalar" },
    { href: "/axtaris", label: "Axtarış" },
  ],
  haqqimizda: [
    { href: "/sehifeler/haqqimizda", label: "Haqqımızda" },
    { href: "/sehifeler/elave", label: "Əlaqə" },
    { href: "/sehifeler-mexfilik", label: "Məxfilik" },
  ].map((x) =>
    x.href === "/sehifeler-mexfilik"
      ? { href: "/sehifeler/mexfilik", label: "Məxfilik" }
      : x
  ),
  destek: [
    { href: "/giris", label: "Giriş" },
    { href: "/qeydiyyat", label: "Qeydiyyat" },
    { href: "/admin", label: "İdarəetmə" },
  ],
};

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 border-t border-[var(--color-border)] bg-[var(--card-bg)]/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-bold">Təhsil Dünyası</span>
            </div>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Azərbaycan üçün müasir təhsil bloqu və məzmun idarəetmə platforması. Müəllimlər,
              şagirdlər və valideynlər üçün bir arada.
            </p>
            <div className="mt-4 space-y-2 text-sm text-[var(--color-muted)]">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                destek@eduaz.az
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Bakı, Azərbaycan
              </p>
            </div>
          </div>
          {Object.entries(footerLinks).map(([title, items]) => (
            <div key={title}>
              <h3 className="font-display text-lg font-semibold mb-4 capitalize">
                {title === "platforma"
                  ? "Platforma"
                  : title === "haqqimizda"
                    ? "Haqqımızda"
                    : "Dəstək"}
              </h3>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--color-muted)] hover:text-primary transition"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-[var(--color-border)] flex flex-col sm:flex-row justify-between gap-4 text-sm text-[var(--color-muted)]">
          <p>© {new Date().getFullYear()} EduAz — Bütün hüquqlar qorunur.</p>
          <p>Sevgi ilə Azərbaycan təhsili üçün hazırlanıb.</p>
        </div>
      </div>
    </footer>
  );
}
