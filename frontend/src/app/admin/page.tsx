"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatsCards } from "@/components/admin/StatsCards";
import { FileText, Users, Eye, BookOpen, MessageSquare, Mail } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { apiFetchClient } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";
import { Button } from "@/components/ui/Button";

const fallbackChart = [
  { gun: "B.e", baxis: 420 },
  { gun: "Ç.a", baxis: 580 },
  { gun: "Ç.", baxis: 510 },
  { gun: "C.a", baxis: 690 },
  { gun: "C.", baxis: 720 },
  { gun: "Ş.", baxis: 480 },
  { gun: "B.", baxis: 390 },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetchClient<DashboardStats>("/stats/dashboard")
      .then((data) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  const popular =
    stats?.recentArticles?.map((a) => ({
      ad: a.title.length > 28 ? a.title.slice(0, 28) + "…" : a.title,
      baxis: (a as { viewCount?: number }).viewCount ?? 0,
    })) ?? [
      { ad: "Riyaziyyat strategiyaları", baxis: 1240 },
      { ad: "Tarixdə Azərbaycan", baxis: 2100 },
      { ad: "Python addımları", baxis: 1890 },
    ];

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">İdarə paneli</h1>
          <p className="text-[var(--color-muted)] mt-1">Platformanın ümumi göstəriciləri</p>
        </div>
        <Link href="/admin/meqaleler/yeni">
          <Button>Yeni məqalə</Button>
        </Link>
      </div>

      <StatsCards
        items={[
          {
            label: "Məqalələr",
            value: loading ? "…" : (stats?.articles ?? 0),
            icon: FileText,
            trend: stats ? `${stats.publishedArticles} dərc olunub` : undefined,
          },
          {
            label: "İstifadəçilər",
            value: loading ? "…" : (stats?.users ?? 0),
            icon: Users,
          },
          {
            label: "Baxışlar",
            value: loading ? "…" : (stats?.totalViews ?? 0).toLocaleString("az-AZ"),
            icon: Eye,
          },
          {
            label: "Kurslar",
            value: loading ? "…" : (stats?.courses ?? 0),
            icon: BookOpen,
          },
          {
            label: "Şərhlər",
            value: loading ? "…" : (stats?.comments ?? 0),
            icon: MessageSquare,
          },
          {
            label: "Abunəçilər",
            value: loading ? "…" : (stats?.subscribers ?? 0),
            icon: Mail,
          },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5">
          <h2 className="font-semibold mb-4">Həftəlik baxışlar</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fallbackChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="gun" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="baxis" stroke="#0D9488" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5">
          <h2 className="font-semibold mb-4">Son məqalələr</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popular} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" />
                <YAxis type="category" dataKey="ad" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="baxis" fill="#F97316" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {stats?.recentArticles && stats.recentArticles.length > 0 && (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5">
          <h2 className="font-semibold mb-4">Son əlavə edilənlər</h2>
          <ul className="divide-y divide-[var(--color-border)]">
            {stats.recentArticles.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="font-medium truncate">{a.title}</span>
                <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs text-primary">
                  {a.status === "PUBLISHED"
                    ? "Dərc olunub"
                    : a.status === "DRAFT"
                      ? "Qaralama"
                      : a.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
