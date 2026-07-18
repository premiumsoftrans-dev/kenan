"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { apiFetchClient, ApiClientError } from "@/lib/api";

export default function SifreUnutdumPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await apiFetchClient("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(
        "Əgər bu e-poçt sistemdə varsa, şifrə sıfırlama təlimatları göndərildi (demo: token API cavabında ola bilər)."
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Xəta baş verdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-2xl font-bold">Şifrəni unutdum</h1>
      <p className="mt-2 text-sm text-[var(--color-muted)]">
        E-poçt ünvanınızı daxil edin — sıfırlama linki göndərəcəyik.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Input
          type="email"
          required
          placeholder="siz@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {message && <p className="text-sm text-primary">{message}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Göndərilir..." : "Link göndər"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link href="/giris" className="text-primary hover:underline">
          Girişə qayıt
        </Link>
      </p>
    </div>
  );
}
