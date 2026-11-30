"use client";
import { useState, type FormEvent } from "react";
import { change, useResource } from "../lib/api";
import { Field, ServiceState } from "./Common";

type Summary = {period:string; income:string; expenses:string; net:string; published?:boolean; revision?:number};
export default function FinancialSummaries({staff}: {staff:boolean}) {
  const path = (staff ? "/admin" : "/resident") + "/finance/summaries";
  const list = useResource<Summary[]>(path);
  const [month,setMonth] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const selected = list.data?.find(row => row.period.slice(0,7) === month);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    setBusy(true);
    try {
      await change(path+"/"+month,{income:fields.get("income"),expenses:fields.get("expenses"),
        published:fields.has("published"),revision:selected?.revision ?? 0},"PUT");
      setMessage("Summary saved."); setMonth(""); list.reload();
    } catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }
  return <section className="section-space">
    <h2>Society financial summaries</h2>
    <ServiceState {...list} />
    {staff && <form className="form-grid" onSubmit={save}>
      <Field label="Summary month"><input type="month" required value={month} onChange={e => setMonth(e.target.value)} /></Field>
      <div className="form-grid full" key={month+"-"+(selected?.revision ?? 0)}>
        <Field label="Total society income (BDT)"><input type="number" name="income" required min="0" max="999999999999.99" step=".01" defaultValue={selected?.income} /></Field>
        <Field label="Total society expenses (BDT)"><input type="number" name="expenses" required min="0" max="999999999999.99" step=".01" defaultValue={selected?.expenses} /></Field>
        <label className="check-label"><input type="checkbox" name="published" defaultChecked={selected?.published} />
          I approve these totals for residents to view</label>
      </div>
      <button className="secondary" disabled={busy || !list.data}>Save monthly summary</button>
    </form>}
    {message && <p role="status">{message}</p>}
    {list.data?.length===0 && <p>No society financial summaries are available.</p>}
    {list.data?.map(row => <article className="entry" key={row.period}><h3>{row.period.slice(0,7)}</h3>
      <p>Income BDT {row.income} · Expenses BDT {row.expenses} · Net BDT {row.net}</p>
      {staff && <><p>{row.published ? "Published to residents" : "Office draft"}</p>
        <button className="secondary" onClick={() => setMonth(row.period.slice(0,7))}>Edit summary</button></>}
    </article>)}
  </section>;
}
