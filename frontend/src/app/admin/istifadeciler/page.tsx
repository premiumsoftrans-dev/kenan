import { DataTable } from "@/components/admin/DataTable";
import { Badge } from "@/components/ui/Badge";

const users = [
  { id: "1", ad: "Leyla Məmmədova", email: "leyla@eduaz.az", rol: "admin" },
  { id: "2", ad: "Rəşad Quliyev", email: "rashad@eduaz.az", rol: "editor" },
  { id: "3", ad: "Aysel Rəhimli", email: "aysel@example.com", rol: "subscriber" },
];

export default function AdminIstifadecilerPage() {
  return (
    <div className="p-6 lg:p-10 space-y-6">
      <h1 className="font-display text-2xl font-bold">İstifadəçilər</h1>
      <DataTable
        keyField="id"
        data={users}
        columns={[
          { key: "ad", label: "Ad" },
          { key: "email", label: "E-poçt" },
          {
            key: "rol",
            label: "Rol",
            render: (row) => <Badge>{String(row.rol)}</Badge>,
          },
        ]}
      />
    </div>
  );
}
