"use client";
import { useState, type FormEvent } from "react";
import { change, useResource } from "../lib/api";
import { Field, ServiceState } from "./Common";

type Rate = { id: number; label: string; amount: string; enabled: boolean };
export default function BillingRates({ refresh }: { refresh: () => void }) {
  const rates = useResource<Rate[]>("/admin/finance/rates");
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>, batch: boolean) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (
      batch &&
      !window.confirm(
        "Issue sandbox invoices for this month to all active residential accounts using the enabled charges?",
      )
    )
      return;
    setBusy(true);
    try {
      if (batch) {
        const result = (await change(
          "/admin/finance/batch",
          Object.fromEntries(data),
        )) as { issued: number };
        setMessage(result.issued + " sandbox invoices issued.");
        refresh();
      } else {
        await change("/admin/finance/rates", {
          label: data.get("label"),
          amount: data.get("amount"),
          enabled: data.has("enabled"),
        });
        setMessage("Charge saved.");
        rates.reload();
        form.reset();
      }
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="entry">
      <summary>Monthly charges and reports</summary>
      <ServiceState {...rates} />
      {rates.data?.map((rate) => (
        <p key={rate.id}>
          {rate.label} · BDT {rate.amount} ·{" "}
          {rate.enabled ? "Enabled" : "Disabled"}
        </p>
      ))}
      <form className="filters" onSubmit={(event) => submit(event, false)}>
        <Field label="Charge name">
          <input required maxLength={100} name="label" list="charge-names" />
        </Field>
        <datalist id="charge-names">
          {rates.data?.map((r) => (
            <option key={r.id} value={r.label} />
          ))}
        </datalist>
        <Field label="Monthly charge in BDT">
          <input type="number" step=".01" min=".01" required name="amount" />
        </Field>
        <label>
          <input type="checkbox" name="enabled" defaultChecked /> Enabled
        </label>
        <button className="secondary" disabled={busy}>
          Save charge
        </button>
      </form>
      <form className="filters" onSubmit={(event) => submit(event, true)}>
        <Field label="Batch billing month">
          <input type="month" name="period" required />
        </Field>
        <Field label="Batch due date">
          <input type="date" name="dueDate" required />
        </Field>
        <button
          className="secondary"
          disabled={busy || !rates.data?.some((r) => r.enabled)}
        >
          Issue monthly batch
        </button>
      </form>
      <a href="/api/admin/finance/report.csv">Download sandbox ledger (CSV)</a>
      {message && <p role="status">{message}</p>}
    </details>
  );
}
