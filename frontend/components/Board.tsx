"use client";
import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Newspaper } from "lucide-react";
import { Post, useResource, dateLabel, change, titles } from "../lib/api";
import { EventCalendar, eventDay, overlaps } from "./EventCalendar";
import { ServiceState, Field } from "./Common";
export default function Board({
  type,
  resident = false,
  featured = false,
}: {
  type: "notices" | "events";
  resident?: boolean;
  featured?: boolean;
}) {
  const store = useResource<Post[]>((resident ? "/resident" : "") + "/" + type);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [scope, setScope] = useState("all");
  const [month, setMonth] = useState(() => eventDay(new Date()).slice(0, 7));
  const [day, setDay] = useState("");
  const [calendar, setCalendar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const matches = (store.data || []).filter(
    (p) =>
      (!category || category === p.category) &&
      [p.title, p.description]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (type === "notices" ||
        scope === "all" ||
        (scope === "upcoming"
          ? Date.parse(p.endsAt || "") >= Date.now()
          : Date.parse(p.endsAt || "") < Date.now())),
  );
  const rows = type === "events" && calendar ? matches.filter(p =>
    overlaps(p, day || month + "-01", day || month + "-31")).sort((a, b) =>
      Date.parse(a.startsAt!) - Date.parse(b.startsAt!)) : matches;
  const feature=featured && !query && !category && scope==="all" ? matches.find(p=>p.endsAt&&Date.parse(p.endsAt)>=Date.now()) ?? matches[0] : undefined;
  async function respond(p: Post) {
    setBusy(true);
    try {
      await change("/resident/events/" + p.id + "/rsvp", {attending: !p.attending}, "PUT");
      setMessage(p.attending ? "Your RSVP was cancelled." : "Your attendance is confirmed.");
      store.reload();
    } catch (e) { setMessage((e as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <div>
      {!resident && type==="notices" && !query && !category && <div className="pinned-posts">{store.data?.filter(p=>p.pinned).slice(0,2).map(p=><Link key={p.id} href={`/notices/${p.id}`}><span>Pinned · {p.category}</span><strong>{p.title}</strong><small>{dateLabel(p.publishAt)}</small></Link>)}</div>}
      {feature && <div className="event-feature"><Link href={`/events/${feature.id}`}><img src="/photos/estate-green.jpg" alt="The central field at KHE"/><div><span>{feature.category} · {dateLabel(feature.startsAt || feature.publishAt)}</span><h2>{feature.title}</h2></div></Link>
      <EventCalendar events={matches} month={month} day={day} onMonth={value=>{setMonth(value);setDay("");setCalendar(true)}} onDay={value=>{setDay(value);setCalendar(true)}}/></div>}
      <div className="filters">
        <Field label={type === "notices" ? "Search notices" : "Search events"}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by keyword"
          />
        </Field>
        <Field label="Category">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {[...new Set(store.data?.map((p) => p.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        {type === "events" && (
          <Field label="When">
            <select value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="all">All dates</option>
              <option value="upcoming">Upcoming and ongoing</option>
              <option value="past">Past events</option>
            </select>
          </Field>
        )}
      </div>
      {type === "events" && <>
        <button className="secondary" type="button" aria-pressed={calendar}
          onClick={() => setCalendar(!calendar)}>{calendar ? "Show event list" : "Show calendar"}</button>
        {calendar && !feature && <EventCalendar events={matches} month={month} day={day} onMonth={value => {
          setMonth(value); setDay("");
        }} onDay={setDay} />}
      </>}
      <ServiceState {...store} />
      {message && <p role="status">{message}</p>}
      {store.data &&
        (rows.length ? (
          <div className="stack">
            {rows.map((p) => (
              <article className="entry board-post" data-priority={p.priority} key={p.id}>
                {type === "notices" && (p.pinned || (p.priority && p.priority !== "NORMAL")) &&
                  <p className={p.priority === "EMERGENCY" ? "emergency-notice" : "meta"}>
                    {[p.pinned && "Pinned", p.priority !== "NORMAL" && titles(p.priority)].filter(Boolean).join(" · ")}
                  </p>}
                <small className="meta">
                  {p.category} ·{" "}
                  {dateLabel(p.startsAt || p.publishAt, !!p.startsAt)}
                </small>
                <h2>{resident?p.title:<Link href={`/${type}/${p.id}`}>{p.title}</Link>}</h2>
                <p>{p.description}</p>
                {p.startsAt && p.endsAt && (
                  <p className="meta">
                    Ends {dateLabel(p.endsAt, true)} · Dhaka time
                  </p>
                )}
                {p.location && <p>{p.location}</p>}
                {p.hasPdf && <a href={"/api/" + (resident ? "resident/" : "") + "notices/" + p.id + "/pdf"}>Download notice PDF</a>}
                {p.albumId && <a href={"/memories#album-" + p.albumId}>View event photographs</a>}
                {resident && p.rsvpEnabled && p.startsAt && Date.parse(p.startsAt) > Date.now() &&
                  <button type="button" className="secondary" disabled={busy} onClick={() => respond(p)}>
                    {p.attending ? "Cancel my RSVP" : "RSVP to attend"}
                  </button>}
                {resident && p.attending && <p className="meta">You are on the attendance list.</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty">
            {type === "events" ? <CalendarDays /> : <Newspaper />}
            <p>
              {store.data.length
                ? "No results match these filters."
                : "No " + type + " have been published here yet."}
            </p>
          </div>
        ))}
    </div>
  );
}
