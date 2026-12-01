"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { api } from "../lib/api";

const Preview = createContext(false);
export function DemoProvider({children}: {children: ReactNode}) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_KHE_DEMO !== "true") return;
    const controller = new AbortController();
    api<{enabled:boolean}>("/demo/status", {signal:controller.signal})
      .then(status => setActive(status.enabled)).catch(() => {});
    return () => controller.abort();
  }, []);
  return <Preview.Provider value={active}>{children}</Preview.Provider>;
}
export const useDemoPreview = () => useContext(Preview);
export function DemoBanner() {
  return useDemoPreview() ? <div className="demo-banner"><span>Local demo · Sample records</span><Link href="/portal">Try the demo portal</Link></div> : null;
}
