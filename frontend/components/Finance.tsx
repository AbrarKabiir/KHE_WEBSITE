"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { useResource, change, dateLabel, Unit } from "../lib/api";
import { Field, ServiceState } from "./Common";
import UnitFields from "./UnitFields";
import BillingRates from "./BillingRates";
import FinancialSummaries from "./FinancialSummaries";
type Invoice = {
  id: number;
  building: string;
  flat: string;
  period: string;
  dueDate: string;
  total: string;
  receipt: string | null;
  paidAt: string | null;
};
function Statement({ invoice }: { invoice: Invoice }) {
  const items = useResource<{ description: string; amount: string }[]>(
    "/resident/finance/invoices/" + invoice.id + "/items",
  );
  return (
    <div className="statement">
      <h3>
        Sandbox {invoice.receipt ? "receipt" : "invoice"} #{invoice.id}
      </h3>
      <p>
        {invoice.building} · Flat {invoice.flat} · {dateLabel(invoice.period)}
      </p>
      <ServiceState {...items} />
      {items.data?.map((l, i) => (
        <p key={i}>
          {l.description} · BDT {l.amount}
        </p>
      ))}
      <strong>Total BDT {invoice.total}</strong>
      {invoice.receipt && (
        <p>
          Sandbox reference {invoice.receipt}
          <br />
          Recorded {dateLabel(invoice.paidAt!, true)}
        </p>
      )}
      <div>
        <a
          className="button secondary"
          href={"/api/resident/finance/invoices/" + invoice.id + "/document"}
        >
          Download PDF
        </a>
      </div>
    </div>
  );
}
export default function Finance({ staff }: { staff: boolean }) {
  const base = (staff ? "/admin" : "/resident") + "/finance/invoices",
    list = useResource<Invoice[]>(base),
    units = useResource<Unit[]>(staff ? "/units" : null);
  const [building, setBuilding] = useState(""),
    [flat, setFlat] = useState(""),
    [lines, setLines] = useState([0]),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [open, setOpen] = useState<number | null>(null);
  async function issue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      d = new FormData(form);
    setBusy(true);
    setMessage("");
    try {
      await change(base, {
        building: building,
        flat: flat,
        period: d.get("period"),
        dueDate: d.get("dueDate"),
        items: lines.map((n) => ({
          description: d.get("description" + n),
          amount: d.get("amount" + n),
        })),
      });
      form.reset();
      setBuilding("");
      setFlat("");
      setLines([0]);
      setMessage("Sandbox invoice issued.");
      list.reload();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function pay(e: FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault();
    const form = e.currentTarget,
      scenario = String(new FormData(form).get("scenario"));
    setBusy(true);
    try {
      const key = scenario + ":" + id;
      let reference = form.dataset.reference;
      if (!reference || form.dataset.action !== key) {
        reference = crypto.randomUUID();
        form.dataset.reference = reference;
        form.dataset.action = key;
      }
      const result = (await change(base + "/" + id + "/payment", {
        reference,
        scenario,
      })) as { outcome: string };
      setMessage("Sandbox outcome: " + result.outcome.toLowerCase() + ".");
      delete form.dataset.reference;
      list.reload();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h2>Billing sandbox</h2>
      <p className="body-copy">
        Development invoices and test payments use BDT. No money moves.
      </p>
      <ServiceState {...list} />
      {staff && list.data && <BillingRates refresh={list.reload}/>}
      {staff && list.data && (
        <form onSubmit={issue} className="form-grid section-space">
          <UnitFields
            units={units.data || []}
            building={building}
            flat={flat}
            choose={(building, flat) => {
              setBuilding(building);
              setFlat(flat);
            }}
          />
          <Field label="Billing month">
            <input type="month" name="period" required />
          </Field>
          <Field label="Due date">
            <input type="date" name="dueDate" required />
          </Field>
          {lines.map((n) => (
            <div key={n} className="form-grid full">
              <Field label="Line description">
                <input required name={"description" + n} maxLength={100} />
              </Field>
              <Field label="Amount in BDT">
                <input
                  required
                  name={"amount" + n}
                  type="number"
                  step=".01"
                  min=".01"
                  max="9999999999.99"
                />
              </Field>
            </div>
          ))}
          <div className="actions full">
            <button
              type="button"
              className="secondary"
              disabled={lines.length >= 20}
              onClick={() => setLines([...lines, lines.length])}
            >
              Add line item
            </button>
            <button className="button primary" disabled={busy || !flat}>
              Issue sandbox invoice
            </button>
          </div>
        </form>
      )}
      {message && (
        <p className="status" role="status">
          {message}
        </p>
      )}
      <div className="stack">
        {list.data?.length === 0 && (
          <p className="empty">No sandbox invoices have been issued.</p>
        )}
        {list.data?.map((i) => (
          <article className="entry" key={i.id}>
            <p className="meta">
              {i.receipt ? "Settled in sandbox" : "Outstanding"} · Due{" "}
              {dateLabel(i.dueDate)}
            </p>
            <h3>
              {i.building} · Flat {i.flat} · BDT {i.total}
            </h3>
            <p>Billing month {i.period.slice(0, 7)}</p>
            {!staff && (
              <>
                <button
                  className="secondary"
                  onClick={() => setOpen(open === i.id ? null : i.id)}
                >
                  {open === i.id
                    ? "Close document"
                    : i.receipt
                      ? "View receipt"
                      : "View invoice"}
                </button>
                {open === i.id && <Statement invoice={i} />}{" "}
                {!i.receipt && (
                  <form className="filters" onSubmit={(e) => pay(e, i.id)}>
                    <Field label="Sandbox scenario">
                      <select name="scenario">
                        <option value="SUCCESS">Successful settlement</option>
                        <option value="FAILURE">Provider failure</option>
                        <option value="CANCEL">Cancelled attempt</option>
                      </select>
                    </Field>
                    <button className="button primary" disabled={busy}>
                      Run sandbox payment
                    </button>
                  </form>
                )}
              </>
            )}
          </article>
        ))}
      </div>
      <FinancialSummaries staff={staff} />
    </>
  );
}
