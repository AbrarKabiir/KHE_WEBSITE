"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { cx } from "./classes";
import { SplitText, useScrollProgress } from "./motion";
type BtnVariant =
  | "primary"
  | "gold"
  | "outline"
  | "ghost"
  | "light"
  | "outline-light"
  | "danger"
  | "subtle";
type BtnSize = "sm" | "md" | "lg";

const btnBase =
  "group/btn relative inline-flex items-center justify-center gap-2 font-medium tracking-[-0.005em] whitespace-nowrap transition-[background,color,box-shadow,transform,border-color] duration-300 ease-[var(--ease-sanctuary)] disabled:cursor-not-allowed disabled:opacity-45 active:translate-y-px select-none";
const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-forest-900 text-ivory hover:bg-forest-700 shadow-[var(--shadow-e1)]",
  gold: "bg-gold text-forest-950 hover:bg-gold-soft",
  outline:
    "border border-forest-900/25 text-forest-900 hover:border-forest-900 hover:bg-forest-900/[0.04]",
  ghost: "text-forest-900 hover:bg-forest-900/[0.06]",
  light: "bg-ivory text-forest-950 hover:bg-white",
  "outline-light": "border border-ivory/35 text-ivory hover:border-ivory hover:bg-ivory/10",
  danger: "bg-brick-ink text-white hover:bg-brick",
  subtle: "bg-forest-900/[0.06] text-forest-900 hover:bg-forest-900/[0.1]",
};
const btnSizes: Record<BtnSize, string> = {
  sm: "h-9 px-3.5 text-[13px] rounded-[var(--radius-sm)]",
  md: "h-11 px-5 text-[14px] rounded-[var(--radius-sm)]",
  lg: "h-14 px-7 text-[15px] rounded-[var(--radius-sm)]",
};

export function Button({
  href,
  children,
  arrow,
  variant = "primary",
  size = "md",
  className,
}: {
  href: string;
  children: ReactNode;
  arrow?: boolean;
  variant?: BtnVariant;
  size?: BtnSize;
  className?: string;
}) {
  return (
    <Link href={href} className={cx(btnBase, btnVariants[variant], btnSizes[size], className)}>
      {children}
      {arrow && <ArrowRight aria-hidden size={16} />}
    </Link>
  );
}
export function Breadcrumbs({
  items,
  tone = "dark",
}: {
  items: { label: string; to?: string }[];
  tone?: "dark" | "light";
}) {
  return (
    <nav aria-label="Breadcrumb">
      <ol
        className={cx(
          "flex flex-wrap items-center gap-2 text-[12.5px]",
          tone === "light" ? "text-ivory/70" : "text-stone",
        )}
      >
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {it.to ? (
              <Link
                href={it.to}
                className={cx(
                  "link-underline",
                  tone === "light" ? "hover:text-ivory" : "hover:text-forest-900",
                )}
              >
                {it.label}
              </Link>
            ) : (
              <span
                aria-current="page"
                className={tone === "light" ? "text-ivory" : "text-forest-900"}
              >
                {it.label}
              </span>
            )}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  italic,
  lead,
  img,
  alt,
  crumbs,
  children,
  tone = "image",
  align = "bottom",
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  lead?: string;
  img?: string;
  alt?: string;
  crumbs: { label: string; to?: string }[];
  children?: ReactNode;
  tone?: "image" | "paper" | "forest";
  align?: "bottom" | "center";
}) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, undefined, "exit");
  const dark = tone !== "paper";
  return (
    <section
      ref={ref}
      data-nav={dark ? "dark" : "light"}
      className={cx(
        "relative overflow-hidden",
        tone === "image"
          ? "min-h-[88svh] bg-forest-950 text-ivory"
          : tone === "forest"
            ? "bg-forest-900 pt-40 pb-20 text-ivory md:pt-48"
            : "paper-texture pt-40 pb-16 text-forest-950 md:pt-48",
      )}
      style={{ "--p": 0 } as CSSProperties}
    >
      {tone === "image" && img && (
        <>
          <img
            src={img}
            alt={alt ?? ""}
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              transform: "translate3d(0, calc(var(--p) * 18vh), 0) scale(1.08)",
              filter: "saturate(.85) brightness(.82)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/70 via-forest-950/20 to-forest-950/85" />
          <div className="grain" />
        </>
      )}
      {tone === "forest" && <div className="blueprint-grid absolute inset-0 opacity-70" />}
      <div
        className={cx(
          "relative mx-auto flex max-w-[1560px] flex-col px-5 md:px-10",
          tone === "image" && "min-h-[88svh] pt-36 pb-14",
          align === "bottom" ? "justify-end" : "justify-center",
        )}
      >
        <Breadcrumbs tone={dark ? "light" : "dark"} items={crumbs} />
        <p className={cx("eyebrow mt-8", dark ? "text-gold" : "text-gold-ink")}>{eyebrow}</p>
        <h1 className="display mt-4 max-w-6xl text-[15vw] leading-[0.86] md:text-[8.4vw] xl:text-[132px]">
          <SplitText text={title} trigger />
          {italic && (
            <>
              <br />
              <em className={dark ? "text-gold-soft" : "text-botanical"}>
                <SplitText text={italic} delay={180} trigger />
              </em>
            </>
          )}
        </h1>
        {lead && (
          <p
            className={cx(
              "mt-8 max-w-xl text-[17px] leading-relaxed",
              dark ? "text-ivory/75" : "text-ink/75",
            )}
          >
            {lead}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

export function SectionHead({
  n,
  eyebrow,
  title,
  text,
  tone = "light",
  className,
}: {
  n?: string;
  eyebrow: string;
  title: ReactNode;
  text?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div className={cx("grid gap-6 md:grid-cols-12", className)}>
      <div className="md:col-span-7">
        <p className={cx("eyebrow", tone === "dark" ? "text-gold" : "text-gold-ink")}>
          {n && <span className="num mr-3">{n}</span>}
          {eyebrow}
        </p>
        <h2
          className={cx(
            "display mt-4 text-[44px] leading-[0.95] md:text-[68px]",
            tone === "dark" ? "text-ivory" : "text-forest-950",
          )}
        >
          {title}
        </h2>
      </div>
      {text && (
        <p
          className={cx(
            "self-end text-[16px] leading-relaxed md:col-span-4 md:col-start-9",
            tone === "dark" ? "text-ivory/70" : "text-ink/75",
          )}
        >
          {text}
        </p>
      )}
    </div>
  );
}

export function Shell({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto max-w-[1560px] px-5 md:px-10", className)}>{children}</div>;
}
