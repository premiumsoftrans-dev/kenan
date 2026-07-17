"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function TenzimlemelerPage() {
  const [siteName, setSiteName] = useState("EduAz — Təhsil Dünyası");
  const [apiUrl, setApiUrl] = useState(process.env.NEXT_PUBLIC_API_URL ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <div className="p-6 lg:p-10 max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Tənzimləmələr</h1>
      {saved && <p className="text-sm text-primary">Parametrlər saxlanıldı (demo).</p>}
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
      >
        <div>
          <label className="text-sm font-medium">Sayt adı</label>
          <Input className="mt-1" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium">API ünvanı</label>
          <Input className="mt-1" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium">Əsas rəng (teal)</label>
          <Input type="color" defaultValue="#0D9488" className="mt-1 h-10 w-20" />
        </div>
        <div>
          <label className="text-sm font-medium">Vurğu rəngi (coral)</label>
          <Input type="color" defaultValue="#F97316" className="mt-1 h-10 w-20" />
        </div>
        <Button type="submit">Saxla</Button>
      </form>
    </div>
  );
}
