"use client";

import { useCallback, useEffect, useState } from "react";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

/** `ready` → Chrome offered an install prompt · `manual` → use the browser menu · `installed` → already running as the app. */
export type InstallState = "ready" | "manual" | "installed";

let deferred: InstallPromptEvent | null = null;

/**
 * Registers the trip service worker (scoped to /host/trip/) and keeps
 * Chrome's install prompt so the menu can offer a real "Install app" button.
 */
export function useInstallApp(): { state: InstallState; install: () => Promise<void> } {
  // Read on first render: the menu that shows this only mounts on the client, after a tap.
  const [state, setState] = useState<InstallState>(() => {
    if (typeof window === "undefined") return "manual";
    if (window.matchMedia("(display-mode: standalone)").matches) return "installed";
    return deferred ? "ready" : "manual";
  });

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/trip-sw.js", { scope: "/host/trip/" }).catch(() => {});
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      deferred = event as InstallPromptEvent;
      setState("ready");
    };
    const onInstalled = () => {
      deferred = null;
      setState("installed");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferred) return;
    const event = deferred;
    deferred = null;
    await event.prompt();
    const { outcome } = await event.userChoice;
    setState(outcome === "accepted" ? "installed" : "manual");
  }, []);

  return { state, install };
}
