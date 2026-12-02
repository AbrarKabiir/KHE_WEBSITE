import { PageHero, Shell } from "./PublicLayout";
import Link from "next/link";
const pad2 = (n: number) => String(n).padStart(2, "0");
const pages: Record<string, { title: string; italic: string; sections: string[][] }> = {
  privacy: {
    title: "Privacy",
    italic: "policy",
    sections: [
      [
        "What we collect",
        "The society office uses registration and contact details to verify residency and assign access to the correct flat.",
      ],
      [
        "What we never publish",
        "Resident identities, occupancy, phone numbers and payment records are never shown on public pages, including the 3D explorer and rental listings.",
      ],
      [
        "How it is used",
        "Information is used only by the society office to verify residence, manage accounts, issue bills and notices, and respond to requests.",
      ],
      [
        "Your records",
        "Ask the society office about the records associated with your account or to request a correction.",
      ],
      [
        "Contact",
        `Raise privacy questions or photograph requests with the society office at B-06, Flat 01.`,
      ],
    ],
  },
  terms: {
    title: "Terms",
    italic: "of use",
    sections: [
      [
        "Using this website",
        "The public website shares information about Kallyanpur Housing Estate. Content may change as the society office updates notices, events and listings.",
      ],
      [
        "Resident accounts",
        "One active primary account is allowed per residential flat. Accounts are approved by the society office after verification. The society office flat (B-06, Flat 01) cannot be registered as a residence.",
      ],
      [
        "Payments",
        "Use the resident portal to review the bills and receipts issued to your account. Contact the office about payment arrangements.",
      ],
      [
        "Rental listings",
        "Listings show approved availability only. No bookings or rental payments are taken online.",
      ],
      [
        "Conduct",
        "Please be respectful in requests, lost and found posts and messages to the office.",
      ],
    ],
  },
  accessibility: {
    title: "Accessibility",
    italic: "statement",
    sections: [
      [
        "Our goal",
        "KHE aims to meet WCAG 2.2 level AA so that every resident — including elderly residents and people with limited technical experience — can use the website and portal.",
      ],
      [
        "Motion",
        "All cinematic animation respects your device’s reduced-motion setting. Scroll-driven scenes become simple, still frames.",
      ],
      [
        "The 3D explorer",
        "Every building, floor and flat in the 3D explorer can also be reached with the keyboard through lists, and through the 2D map alternative.",
      ],
      [
        "Reading comfort",
        "Use browser zoom to enlarge the text. In the photograph viewer, use the arrow keys to move and Escape to return to the gallery.",
      ],
      ["Feedback", `Report accessibility difficulties to the society office at B-06, Flat 01.`],
    ],
  },
};

export default function Information({ section }: { section?: string }) {
  if (!section)
    return (
      <>
        <PageHero
          tone="paper"
          eyebrow="Information"
          title="Using this site"
          crumbs={[{ label: "Home", to: "/" }, { label: "Site information" }]}
        />
        <Shell className="grid gap-8 py-16 md:grid-cols-3">
          {Object.entries(pages).map(([key, page]) => (
            <article id={key} key={key}>
              <h2 className="display text-[32px]">
                <Link href={"/" + key}>
                  {page.title} {page.italic}
                </Link>
              </h2>
              <p className="mt-4">{page.sections[0][1]}</p>
            </article>
          ))}
        </Shell>
      </>
    );
  const d = pages[section];
  return (
    <>
      <PageHero
        tone="paper"
        eyebrow="Information"
        title={d.title}
        italic={d.italic}
        crumbs={[{ label: "Home", to: "/" }, { label: `${d.title} ${d.italic}` }]}
      />
      <section data-nav="light" className="bg-ivory py-16 md:py-24">
        <Shell className="grid gap-12 lg:grid-cols-12">
          <nav aria-label="On this page" className="lg:col-span-3">
            <ul className="sticky top-24 flex flex-col gap-2 text-[14px]">
              {d.sections.map(([t], i) => (
                <li key={t}>
                  <a href={`#s-${i}`} className="text-stone hover:text-forest-950">
                    <span className="num mr-2 font-mono text-[11px]">{pad2(i + 1)}</span>
                    {t}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-2xl lg:col-span-7 lg:col-start-5">
            {d.sections.map(([t, body], i) => (
              <div
                key={t}
                id={`s-${i}`}
                className="scroll-mt-24 border-t border-forest-900/12 py-8"
              >
                <h2 className="display text-[32px] text-forest-950">{t}</h2>
                <p className="mt-3 text-[17px] leading-[1.75] text-ink/80">{body}</p>
              </div>
            ))}
          </div>
        </Shell>
      </section>
    </>
  );
}
