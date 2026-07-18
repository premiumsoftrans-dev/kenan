"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

export default function QeydiyyatPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      router.push("/profil");
    } catch {
      setError("Qeydiyyat tamamlanmadı. Backend qoşulduqdan sonra yenidən cəhd edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-[var(--color-border)] bg-gradient-to-b from-primary/5 to-[var(--card-bg)] p-8 shadow-xl"
      >
        <h1 className="font-display text-2xl font-bold text-center">Yeni hesab yaradın</h1>
        <p className="text-center text-sm text-[var(--color-muted)] mt-2">Pulsuz qeydiyyat — bir dəqiqə çəkir</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Ad, soyad</label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Adınız" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">E-poçt</label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Şifrə</label>
            <Input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" variant="accent" className="w-full" disabled={loading}>
            {loading ? "Gözləyin..." : "Qeydiyyatdan keç"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          Artıq hesabınız var?{" "}
          <Link href="/giris" className="text-primary font-semibold hover:underline">
            Giriş
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
