"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { CircleUserRound, Menu, X } from "lucide-react";
import Brand from "./Brand";
import { DemoBanner } from "./DemoPreview";
import { PublicNav, PublicFooter } from "./sanctuary/PublicShell";

import { PRIMARY_LINKS } from "./sanctuary/navigation";

function isWorkspace(path: string) {
  return path === "/portal" || path === "/admin";
}
export function Header() {
  const path = usePathname();
  return isWorkspace(path) ? <WorkspaceHeader /> : <PublicNav key={path} />;
}
function WorkspaceHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header className="masthead">
      <div className="nav-inner">
        <Link
          href="/"
          className="brand-link"
          onClick={() => setOpen(false)}
        >
          <Brand />
        </Link>
        <nav
          className={open ? "main-nav expanded" : "main-nav"}
          aria-label="Main"
          id="site-menu"
          onKeyDown={(e) => {
            if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
          }}
        >
          {PRIMARY_LINKS.map(({ label: title, to: href }) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {title}
            </Link>
          ))}
        </nav>
        <Link
          href="/portal"
          className="portal-link"
          onClick={() => setOpen(false)}
        >
          <CircleUserRound size={17} />
          Resident Portal
        </Link>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls="site-menu"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            if (!open) requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>("#site-menu a")?.focus());
          }}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <DemoBanner />
    </header>
  );
}
export function Footer() {
  const path = usePathname();
  if (!isWorkspace(path)) return <PublicFooter />;

  return (
    <footer className="footer">
      <div className="shell footer-body">
        <div>
          <Link href="/" className="brand-link">
            <Brand />
          </Link>
          <p>Dhaka, Bangladesh · Established 1984</p>
        </div>
        <div>
          <strong>Society office</strong>
          <p>
            B-06, Flat 01 · First floor
            <br />
            Right portion, right of the staircase
          </p>
        </div>
        <div className="foot-links">
          <Link href="/explore">Estate map</Link>
          <Link href="/portal">Resident portal</Link>
          <Link href="/information">Privacy, terms & accessibility</Link>
        </div>
      </div>
      <div className="shell copyright">
        © {new Date().getFullYear()} Kallyanpur Housing Estate
      </div>
    </footer>
  );
}
