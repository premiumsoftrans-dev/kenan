"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";

const KEY = "eduaz_cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(KEY)) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem(KEY, "accepted");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed bottom-24 md:bottom-6 left-4 right-4 z-[80] mx-auto max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-4 shadow-2xl sm:p-5"
        >
          <p className="text-sm text-[var(--color-foreground)] leading-relaxed">
            Bu sayt təcrübəni yaxşılaşdırmaq üçün kukilərdən istifadə edir. Davam etməklə{" "}
            <Link href="/sehifeler/mexfilik" className="text-primary underline">
              Məxfilik Siyasəti
            </Link>
            ni qəbul etmiş olursunuz.
          </p>
          <div className="mt-3 flex gap-2 justify-end">
            <Button size="sm" variant="outline" onClick={accept}>
              Yalnız zəruri
            </Button>
            <Button size="sm" onClick={accept}>
              Qəbul edirəm
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
