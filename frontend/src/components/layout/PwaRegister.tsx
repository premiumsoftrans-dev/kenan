"use client";

import { useEffect } from "react";

/** Registers the Progressive Web App service worker. */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* ignore SW errors in dev */
    });
  }, []);
  return null;
}
