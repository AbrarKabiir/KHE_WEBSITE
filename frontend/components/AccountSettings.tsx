"use client";

import { useState, type FormEvent } from "react";
import { change, dateLabel, titles, useResource } from "../lib/api";
import { Field, ServiceState } from "./Common";
import type { Person } from "./Portal";
import StaffAccounts from "./StaffAccounts";

type Resident = Person & {
  id: number;
  status: string;
  floor: number;
  portion: string;
  side: string;
};
type AuditEntry = {
  id: number;
  action: string;
  subject: string;
  occurredAt: string;
  actorName: string;
};

function PasswordForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await change("/me/password", Object.fromEntries(fields));
      window.location.replace("/portal?password=updated");
    } catch (failure) {
      setError((failure as Error).message);
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>Change password</h2>
      <p>After changing your password, sign in again on each device.</p>
      <form className="form-grid" onSubmit={submit}>
        <Field label="Current password">
          <input
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
        </Field>
        <Field label="New password (at least 12 characters)">
          <input
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={72}
            required
          />
        </Field>
        <div className="full">
          <button className="button primary" disabled={busy}>
            Change password
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="status error">
          {error}
        </p>
      )}
    </section>
  );
}

function ResidentRecovery({id}: {id: number}) {
  const [code,setCode] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function issue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCode(""); setError(""); setBusy(true);
    try {
      const result = await change("/admin/recovery/" + id,{identityVerified:true}) as {code: string};
      setCode(result.code);
    } catch (failure) { setError((failure as Error).message); }
    finally { setBusy(false); }
  }
  return <details><summary>Password recovery</summary>
    {code ? <div><p>Give this code to the verified resident. It expires in 15 minutes.</p><p><code>{code}</code></p>
      <button className="secondary" onClick={() => setCode("")}>Hide code</button></div> :
      <form onSubmit={issue}>
        <label className="check-label"><input type="checkbox" required />I verified this resident’s identity against the office records.</label>
        <button className="secondary" disabled={busy}>Issue one-time recovery code</button>
      </form>}
    {error && <p role="alert">{error}</p>}
  </details>;
}

function ResidentAccounts({allowRecovery}: {allowRecovery: boolean}) {
  const residents = useResource<Resident[]>("/admin/residents");
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const person = residents.data?.find((item) => String(item.id) === id);
  const actions =
    person?.status === "ACTIVE"
      ? ["SUSPEND", "DEACTIVATE"]
      : person?.status === "SUSPENDED"
        ? ["REINSTATE", "DEACTIVATE"]
        : [];

  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!person) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const action = String(fields.get("action"));
    if (
      !window.confirm(
        titles(action) +
          " the account for " +
          person.fullName +
          " at " +
          person.building +
          " Flat " +
          person.flat +
          "?",
      )
    )
      return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await change(
        "/admin/residents/" + person.id + "/status",
        Object.fromEntries(fields),
      );
      setMessage("Account status updated.");
      form.reset();
      residents.reload();
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="section-space">
      <h2>Resident accounts</h2>
      <ServiceState {...residents} />
      {residents.data?.length === 0 && (
        <p className="empty">No registrations have been reviewed.</p>
      )}
      {!!residents.data?.length && (
        <Field label="Resident">
          <select
            value={id}
            onChange={(event) => {
              setId(event.target.value);
              setMessage("");
              setError("");
            }}
          >
            <option value="">Select an account</option>
            {residents.data.map((item) => (
              <option key={item.id} value={item.id}>
                {item.building} · Flat {item.flat} · {item.fullName} ·{" "}
                {titles(item.status)}
              </option>
            ))}
          </select>
        </Field>
      )}
      {person && (
        <article className="entry">
          <h3>{person.fullName}</h3>
          <p>
            {person.building} · Flat {person.flat} · Floor {person.floor} ·{" "}
            {titles(person.portion)} portion · {titles(person.side)} of
            staircase
          </p>
          <p className="meta">
            {person.phone} · {titles(person.status)}
          </p>
          {!!actions.length && (
            <form
              className="form-grid"
              onSubmit={update}
              key={person.id + person.status}
            >
              <Field label="Account action">
                <select name="action" required defaultValue="">
                  <option value="">Choose an action</option>
                  {actions.map((action) => (
                    <option key={action} value={action}>
                      {titles(action)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Reason">
                <input required name="reason" maxLength={400} />
              </Field>
              <div className="full">
                <button className="secondary" disabled={busy}>
                  Update account status
                </button>
              </div>
            </form>
          )}
          {allowRecovery && person.status === "ACTIVE" && <ResidentRecovery key={person.id} id={person.id} />}
        </article>
      )}
      {message && (
        <p className="status" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="status error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

function AuditLog() {
  const audit = useResource<AuditEntry[]>("/admin/audit");
  return (
    <section className="section-space">
      <h2>Audit log</h2>
      <button
        type="button"
        className="secondary"
        onClick={audit.reload}
        disabled={audit.loading}
      >
        Refresh activity
      </button>
      <ServiceState {...audit} />
      {audit.data?.length === 0 && (
        <p className="empty">No audited activity has been recorded.</p>
      )}
      <div className="stack">
        {audit.data?.map((item) => (
          <article className="entry" key={item.id}>
            <h3>{titles(item.action)}</h3>
            <p>
              {item.actorName} · {dateLabel(item.occurredAt, true)}
            </p>
            <p className="meta">Record {item.subject}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function AccountSettings({ user }: { user: Person }) {
  return (
    <>
      <PasswordForm />
      {(user.role === "SUPER_ADMIN" || user.permissions?.split(",").includes("RESIDENTS")) &&
        <ResidentAccounts allowRecovery={user.role === "SUPER_ADMIN"} />}
      {user.role === "SUPER_ADMIN" && <StaffAccounts />}
      {user.role === "SUPER_ADMIN" && <AuditLog />}
    </>
  );
}
