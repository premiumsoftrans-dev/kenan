"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Mail } from "lucide-react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
      <div className="rounded-3xl border border-[var(--color-border)] bg-gradient-to-r from-primary/10 via-[var(--card-bg)] to-accent/10 p-8 sm:p-12 text-center">
        <Mail className="h-10 w-10 mx-auto text-primary mb-4" />
        <h2 className="font-display text-2xl sm:text-3xl font-bold">Xəbər bülleteninə abunə olun</h2>
        <p className="mt-2 text-[var(--color-muted)] max-w-md mx-auto">
          Yeni məqalələr, kurslar və təhsil xəbərləri birbaşa e-poçtunuza gəlsin.
        </p>
        {sent ? (
          <p className="mt-6 text-primary font-medium">Təşəkkürlər! Abunəliyiniz qeydə alındı.</p>
        ) : (
          <form onSubmit={submit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <Input
              type="email"
              required
              placeholder="E-poçt ünvanınız"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" variant="accent">
              Abunə ol
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
