"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { apiFetchClient, ApiClientError } from "@/lib/api";

export default function ElaqePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setStatus("");
    try {
      await apiFetchClient("/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, subject, message }),
      });
      setStatus("Mesajınız göndərildi. Tezliklə cavab verəcəyik!");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Göndərilmədi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold">Əlaqə</h1>
      <p className="mt-2 text-[var(--color-muted)]">
        Suallarınız, təklifləriniz və əməkdaşlıq üçün bizə yazın.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium">Ad</label>
          <Input className="mt-1" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium">E-poçt</label>
          <Input
            type="email"
            className="mt-1"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Mövzu</label>
          <Input className="mt-1" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium">Mesaj</label>
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--card-bg)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        {status && <p className="text-sm text-primary">{status}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={loading}>
          {loading ? "Göndərilir..." : "Göndər"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-[var(--color-muted)]">
        <Link href="/" className="text-primary hover:underline">
          Ana səhifəyə qayıt
        </Link>
      </p>
    </div>
  );
}
