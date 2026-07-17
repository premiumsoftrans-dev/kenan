import Link from "next/link";
import { DataTable } from "@/components/admin/DataTable";

const pages = [
  { id: "1", basliq: "Haqqımızda", slug: "haqqimizda" },
  { id: "2", basliq: "Əlaqə", slug: "elaqe" },
  { id: "3", basliq: "Məxfilik", slug: "mexfilik" },
];

export default function AdminSehifelerPage() {
  return (
    <div className="p-6 lg:p-10 space-y-6">
      <h1 className="font-display text-2xl font-bold">Səhifə qurucusu</h1>
      <p className="text-sm text-[var(--color-muted)]">Statik səhifələrin siyahısı</p>
      <DataTable
        keyField="id"
        data={pages}
        columns={[
          { key: "basliq", label: "Başlıq" },
          { key: "slug", label: "Slug" },
          {
            key: "slug",
            label: "Baxış",
            render: (row) => (
              <Link href={`/sehifeler/${row.slug}`} className="text-primary text-sm">
                Aç
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
