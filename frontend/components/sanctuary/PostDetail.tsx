"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CalendarDays, Clock, MapPin } from "lucide-react";
import { useResource, dateLabel, titles, type Post } from "../../lib/api";
import { ServiceState } from "../Common";
import { PageHero, Shell, Button } from "./PublicLayout";
export default function PostDetail({ type, id }: { type: "events" | "notices"; id: string }) {
  const records = useResource<Post[]>("/" + type);
  const [message, setMessage] = useState("");
  const post = records.data?.find((p) => String(p.id) === id);
  const others = (records.data ?? []).filter((p) => p.id !== post?.id).slice(0, 3);
  const label = type === "events" ? "Events" : "Notices";
  if (!post)
    return (
      <div className="sanctuary">
        <section data-nav="light" className="bg-ivory pt-40 pb-24">
          <Shell>
            <h1 className="display text-[48px]">
              {records.loading ? label : "Publication unavailable"}
            </h1>
            <ServiceState {...records} />
            {records.data && <p>This publication is unavailable.</p>}
            <Button className="mt-6" href={"/" + type}>
              All {type}
            </Button>
          </Shell>
        </section>
      </div>
    );
  if (type === "notices") {
    return (
      <div className="sanctuary">
        <div className="public-story public-content">
          <article data-nav="light" className="bg-ivory pt-32 pb-24 md:pt-40">
            <Shell className="grid gap-14 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <Link
                  href="/notices"
                  className="inline-flex items-center gap-2 text-[13.5px] text-stone hover:text-forest-950"
                >
                  <ArrowLeft className="size-4" /> All notices
                </Link>
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  {post.priority && (
                    <span className="eyebrow text-gold-ink">{titles(post.priority)}</span>
                  )}
                  <span className="eyebrow">{post.category}</span>
                </div>
                <h1 className="display mt-6 text-[48px] leading-[0.98] text-forest-950 md:text-[76px]">
                  {post.title}
                </h1>
                <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-y border-forest-900/10 py-4 text-[13.5px] text-stone">
                  <span className="num">Published {dateLabel(post.publishAt)}</span>
                  <span>Society office</span>
                </div>
                <div className="mt-8 flex max-w-2xl flex-col gap-5 text-[18px] leading-[1.75] text-ink/85">
                  <p className="whitespace-pre-line">{post.description}</p>
                  {post.hasPdf && (
                    <a className="underline" href={`/api/notices/${post.id}/pdf`}>
                      Download notice PDF
                    </a>
                  )}
                </div>
                <div className="mt-10 flex gap-3">
                  <button className="secondary" onClick={() => window.print()}>
                    Print
                  </button>
                  <button
                    className="secondary"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(location.href);
                        setMessage("Link copied.");
                      } catch {
                        setMessage("Copy the address from your browser.");
                      }
                    }}
                  >
                    Copy link
                  </button>
                  <span role="status">{message}</span>
                </div>
              </div>
              <aside className="lg:col-span-3 lg:col-start-10">
                {others.length > 0 && <p className="eyebrow text-stone">More notices</p>}
                <ul className="mt-4 flex flex-col">
                  {others.map((o) => (
                    <li key={o.id} className="border-t border-forest-900/10 py-4">
                      <Link href={`/notices/${o.id}`} className="group block">
                        <span className="num font-mono text-[11.5px] text-stone">
                          {dateLabel(o.publishAt)}
                        </span>
                        <span className="mt-1 block text-[15px] leading-snug font-medium text-forest-950 group-hover:text-botanical">
                          {o.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            </Shell>
          </article>
        </div>
      </div>
    );
  }
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <PageHero
          eyebrow={`Event · ${post.category}`}
          title={post.title}
          img="/photos/estate-green.jpg"
          alt="The playing field at KHE"
          crumbs={[
            { label: "Home", to: "/" },
            { label: "Events", to: "/events" },
            { label: post.title },
          ]}
        />
        <section data-nav="light" className="bg-ivory py-16 md:py-24">
          <Shell className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[19px] leading-[1.7] text-ink/85">{post.description}</p>
              {post.albumId && (
                <Link className="mt-6 block underline" href={`/memories#album-${post.albumId}`}>
                  View event photographs
                </Link>
              )}
            </div>
            <aside className="lg:col-span-4 lg:col-start-9">
              <dl className="flex flex-col divide-y divide-forest-900/10 rounded-[var(--radius-md)] border border-forest-900/12 bg-white/60">
                {[
                  [
                    CalendarDays,
                    "Starts (Dhaka)",
                    dateLabel(post.startsAt || post.publishAt, true),
                  ],
                  [Clock, "Ends (Dhaka)", post.endsAt && dateLabel(post.endsAt, true)],
                  [MapPin, "Place", post.location],
                ]
                  .filter((row) => row[2])
                  .map(([Icon, k, v]) => {
                    const I = Icon as typeof Clock;
                    return (
                      <div key={k as string} className="grid grid-cols-[20px_1fr] gap-x-4 p-5">
                        <dt className="col-span-2 flex items-center gap-4 text-[12.5px] text-stone">
                          <I aria-hidden className="size-5 text-botanical" />
                          {k as string}
                        </dt>
                        <dd className="col-start-2 mt-0.5 text-[15px] font-medium text-forest-950">
                          {v as string}
                        </dd>
                      </div>
                    );
                  })}
              </dl>
              {post.rsvpEnabled && (
                <Button href="/portal" className="mt-4">
                  RSVP in the resident portal
                </Button>
              )}
            </aside>
          </Shell>
        </section>
      </div>
    </div>
  );
}
