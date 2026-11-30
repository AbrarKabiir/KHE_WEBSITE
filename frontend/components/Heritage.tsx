"use client";
import { useState, type FormEvent } from "react";
import { change, titles, useResource } from "../lib/api";
import { Field, ServiceState } from "./Common";

type Entry = {id: number; year: number; title: string; story: string; sourceNote: string; status: string; revision: number};
const founding = {id: 0, year: 1984, title: "Kallyanpur Housing Estate was established.", story: ""};
export function HeritageTimeline() {
  const list = useResource<Entry[]>("/heritage");
  const timeline = [founding, ...list.data ?? []].sort((a,b) => a.year-b.year);
  return <section aria-label="Heritage timeline"><h2>Heritage</h2>
    {timeline.map(e => <div key={e.id}><p><strong>{e.year}</strong> · {e.title}</p>{e.story && <p>{e.story}</p>}</div>)}
    {list.error && <ServiceState {...list} />}
  </section>;
}

function EntryFields({entry}: {entry?: Entry}) {
  return <>
    <Field label="Year"><input type="number" name="year" required min={1} max={9999} defaultValue={entry?.year} /></Field>
    <Field label="Title"><input name="title" required maxLength={140} defaultValue={entry?.title} /></Field>
    <Field full label="Memory or milestone"><textarea name="story" required maxLength={2000} defaultValue={entry?.story} /></Field>
    <Field full label="Source for the office to verify (private)"><textarea name="sourceNote" required maxLength={600} defaultValue={entry?.sourceNote} /></Field>
  </>;
}

export function HeritageDesk({staff}: {staff: boolean}) {
  const base = staff ? "/admin/heritage" : "/resident/heritage";
  const list = useResource<Entry[]>(base);
  const [busy,setBusy] = useState(false);
  const [feedback,setFeedback] = useState("");
  async function save(e: FormEvent<HTMLFormElement>, previous?: Entry) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const entry = {year:Number(data.get("year")),title:data.get("title"),story:data.get("story"),sourceNote:data.get("sourceNote")};
    setBusy(true);
    try {
      if (previous) await change(base + "/" + previous.id, {entry,status:data.get("status"),revision:previous.revision},"PUT");
      else await change(base,entry);
      if (!previous) form.reset();
      setFeedback(previous ? "Review saved." : "Contribution submitted for verification.");
      list.reload();
    } catch (error) { setFeedback((error as Error).message); }
    finally { setBusy(false); }
  }
  return <>
    <h2>Estate heritage</h2>
    <form className="form-grid" onSubmit={e => save(e)}>
      <EntryFields />
      <button className="button primary" disabled={busy}>Submit contribution</button>
    </form>
    {feedback && <p role="status">{feedback}</p>}
    <ServiceState {...list} />
    <div className="stack section-space">{list.data?.map(item => <article className="entry" key={item.id}>
      <small>{titles(item.status)}</small><h3>{item.year} · {item.title}</h3>
      {staff ? <details><summary>Review contribution</summary>
        <form className="form-grid" key={item.revision} onSubmit={e => save(e,item)}>
          <EntryFields entry={item} />
          <Field label="Publication decision"><select name="status" defaultValue={item.status}>
            <option value="PENDING">Keep under review</option><option value="PUBLISHED">Verified for public display</option>
            <option value="WITHDRAWN">Withdraw from timeline</option>
          </select></Field>
          <button className="secondary" disabled={busy}>Save review</button>
        </form></details> : <p>{item.story}</p>}
    </article>)}</div>
  </>;
}
