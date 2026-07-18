import Link from "next/link";
import { DEMO_COURSES } from "@/lib/demo-data";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/Button";

export default function AdminKurslarPage() {
  const rows = DEMO_COURSES.map((c) => ({
    id: c.id,
    basliq: c.title,
    seviyye: c.level ?? "—",
    telebe: c.studentsCount ?? 0,
    slug: c.slug,
  }));

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <h1 className="font-display text-2xl font-bold">Kurslar</h1>
      <Button size="sm">Yeni kurs</Button>
      <DataTable
        keyField="id"
        data={rows}
        columns={[
          { key: "basliq", label: "Başlıq" },
          { key: "seviyye", label: "Səviyyə" },
          { key: "telebe", label: "Şagird" },
          {
            key: "slug",
            label: "Keçid",
            render: (row) => (
              <Link href={`/kurslar/${row.slug}`} className="text-primary text-sm">
                Bax
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
