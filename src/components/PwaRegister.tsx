"use client";

import { useEffect } from "react";

// Global declaration for beforeinstallprompt
declare global {
  interface Window {
    __pwaInstallPrompt?: any;
  }
}

export default function PwaRegister() {
  useEffect(() => {
    // 1. Register Service Worker (Active in all environments for PWA installation)
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            console.log("[PWA] Service Worker registered with scope:", reg.scope);
          })
          .catch((err) => {
            console.warn("[PWA] Service Worker registration notice:", err);
          });
      });
    }

    // 2. Capture beforeinstallprompt event for PWA installation
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      window.__pwaInstallPrompt = e;
      window.dispatchEvent(new Event("pwa-prompt-available"));
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  return null;
}
