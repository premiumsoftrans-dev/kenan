"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { isAdmin } from "@/lib/auth";

export default function GirisPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@edu.az");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      router.push(isAdmin(user) ? "/admin" : "/profil");
    } catch {
      setError("Giriş alınmadı. E-poçt və ya şifrə yanlışdır.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-[var(--color-border)] bg-[var(--card-bg)] p-8 shadow-xl"
      >
        <div className="flex justify-center mb-6">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
            <GraduationCap className="h-7 w-7" />
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold text-center">Hesabınıza daxil olun</h1>
        <p className="text-center text-sm text-[var(--color-muted)] mt-2">EduAz təhsil platforması</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">E-poçt</label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="siz@example.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Şifrə</label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <p className="mt-2 text-right">
              <Link href="/sifre-unutdum" className="text-xs text-primary hover:underline">
                Şifrəni unutdum?
              </Link>
            </p>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Gözləyin..." : "Daxil ol"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          Hesabınız yoxdur?{" "}
          <Link href="/qeydiyyat" className="text-primary font-semibold hover:underline">
            Qeydiyyat
          </Link>
        </p>
        <div className="mt-4 rounded-xl bg-primary/5 border border-primary/15 p-3 text-xs text-[var(--color-muted)] space-y-1">
          <p className="font-semibold text-[var(--color-foreground)]">Demo giriş</p>
          <p>
            Admin: <code className="text-primary">admin@edu.az</code> /{" "}
            <code className="text-primary">Admin123!</code>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
