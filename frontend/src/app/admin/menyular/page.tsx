import { DataTable } from "@/components/admin/DataTable";

const menus = [
  { id: "1", ad: "Əsas menyu", element: 5, yer: "Başlıq" },
  { id: "2", ad: "Alt menyu", element: 8, yer: "Altbilgi" },
];

export default function AdminMenyularPage() {
  return (
    <div className="p-6 lg:p-10 space-y-6">
      <h1 className="font-display text-2xl font-bold">Menyu qurucusu</h1>
      <DataTable
        keyField="id"
        data={menus}
        columns={[
          { key: "ad", label: "Menyu adı" },
          { key: "yer", label: "Yerləşmə" },
          { key: "element", label: "Element sayı" },
        ]}
      />
    </div>
  );
}
