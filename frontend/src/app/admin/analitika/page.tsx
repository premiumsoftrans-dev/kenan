"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const traffic = [
  { ay: "Yan", deyer: 2400 },
  { ay: "Fev", deyer: 3100 },
  { ay: "Mar", deyer: 2800 },
  { ay: "Apr", deyer: 3900 },
  { ay: "May", deyer: 4200 },
  { ay: "İyn", deyer: 4800 },
  { ay: "İyl", deyer: 5100 },
];

const devices = [
  { ad: "Mobil", deyer: 58 },
  { ad: "Masaüstü", deyer: 32 },
  { ad: "Planşet", deyer: 10 },
];

const COLORS = ["#0D9488", "#F97316", "#14b8a6"];

export default function AnalitikaPage() {
  return (
    <div className="p-6 lg:p-10 space-y-8">
      <h1 className="font-display text-2xl font-bold">Analitika</h1>
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5">
        <h2 className="font-semibold mb-4">Aylıq trafik</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={traffic}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="ay" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="deyer" stroke="#0D9488" fill="#0D9488" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5 max-w-md">
        <h2 className="font-semibold mb-4">Cihaz payı</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={devices} dataKey="deyer" nameKey="ad" cx="50%" cy="50%" outerRadius={80} label>
                {devices.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
