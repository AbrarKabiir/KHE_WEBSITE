"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { change, dateLabel, titles, useResource } from "../lib/api";
import { Field, ServiceState } from "./Common";

type Report = {
  id: number;
  kind: string;
  title: string;
  details: string;
  status: string;
  own?: boolean;
  createdAt: string;
};
type Contact = {
  id: number;
  label: string;
  phone: string;
  published: boolean;
  verifiedOn: string;
};
type Notice = { key: string; title: string; occurredAt: string; read: boolean };
type Pass = { id: number; expiresAt: string; status: string };
type Services = {
  reports: Report[];
  contacts: Contact[];
  notifications?: Notice[];
  passes?: Pass[];
  visitorPreview: boolean;
};
type Issue = { id: number; token: string };
type Run = (work: () => Promise<unknown>, success: string) => void;

function ContactForm({
  contact,
  run,
  done,
}: {
  contact?: Contact;
  run: Run;
  done: () => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget,
      values = new FormData(form);
    run(async () => {
      await change(
        "/admin/services/contacts" + (contact ? "/" + contact.id : ""),
        {
          label: values.get("label"),
          phone: values.get("phone"),
          verified: values.has("verified"),
          published: values.has("published"),
        },
        contact ? "PUT" : "POST",
      );
      form.reset();
      done();
    }, "Directory updated.");
  }
  return (
    <form onSubmit={submit} className="form-grid">
      <Field label="Service or office">
        <input
          name="label"
          required
          maxLength={100}
          defaultValue={contact?.label}
        />
      </Field>
      <Field label="Telephone">
        <input
          type="tel"
          name="phone"
          required
          maxLength={25}
          defaultValue={contact?.phone}
        />
      </Field>
      <label className="check">
        <input name="verified" type="checkbox" required /> I verified this
        number with the service.
      </label>
      <label className="check">
        <input
          name="published"
          type="checkbox"
          defaultChecked={contact?.published}
        />{" "}
        Publish to residents
      </label>
      <button className="button primary">
        {contact ? "Save contact" : "Add contact"}
      </button>
    </form>
  );
}

export default function CommunityServices({
  staff = false,
}: {
  staff?: boolean;
}) {
  const base = (staff ? "/admin" : "/resident") + "/services";
  const store = useResource<Services>(base);
  const [tab, setTab] = useState("Lost and found");
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  const [contactId, setContactId] = useState(0),
    [issued, setIssued] = useState<Issue | null>(null),
    [verified, setVerified] = useState<boolean | null>(null);
  const data = store.data;
  async function run(work: () => Promise<unknown>, success: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await work();
      setMessage(success);
      store.reload();
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function report(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget,
      fields = Object.fromEntries(new FormData(form));
    void run(async () => {
      await change(base + "/reports", fields);
      form.reset();
    }, "Report sent for office review.");
  }
  function issue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minutes = Number(new FormData(event.currentTarget).get("minutes"));
    void run(async () => {
      const result = await change(base + "/passes", { minutes });
      setIssued(result as Issue);
    }, "Local visitor pass issued.");
  }
  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget,
      token = String(new FormData(form).get("token")).trim();
    setVerified(null);
    void run(async () => {
      const response = (await change(base + "/passes/verify", { token })) as {
        valid: boolean;
      };
      setVerified(response.valid);
      form.reset();
    }, "Pass checked.");
  }
  const tabs = [
    "Lost and found",
    "Verified contacts",
    ...(!staff ? ["Notifications"] : []),
    ...(data?.visitorPreview ? ["Visitor passes"] : []),
  ];
  return (
    <section>
      <h2>Community services</h2>
      <div className="filters">
        <Field label="Service">
          <select
            value={tab}
            onChange={(e) => {
              setTab(e.target.value);
              setMessage("");
              setError("");
              setVerified(null);
            }}
          >
            {tabs.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </Field>
      </div>
      <ServiceState {...store} />
      {error && (
        <p role="alert" className="service-error">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {data && (
        <fieldset
          disabled={busy}
          style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}
        >
          {tab === "Lost and found" && (
            <div className="stack">
              <h3>
                {staff ? "Review lost and found reports" : "Lost and found"}
              </h3>
              {!staff && (
                <form className="form-grid" onSubmit={report}>
                  <Field label="Report type">
                    <select name="kind">
                      <option value="LOST">Lost item</option>
                      <option value="FOUND">Found item</option>
                    </select>
                  </Field>
                  <Field label="Item">
                    <input name="title" maxLength={120} required />
                  </Field>
                  <Field full label="Description">
                    <textarea
                      name="details"
                      maxLength={600}
                      required
                      placeholder="Describe the item and location. Keep personal details private."
                    />
                  </Field>
                  <button className="button primary">Submit for review</button>
                </form>
              )}
              {data.reports.length === 0 && <p>No reports to show.</p>}
              {data.reports.map((r) => (
                <article className="entry" key={r.id}>
                  <small>
                    {titles(r.kind)} · {titles(r.status)} ·{" "}
                    {dateLabel(r.createdAt)}
                  </small>
                  <h4>{r.title}</h4>
                  <p>{r.details}</p>
                  {staff && r.status === "PENDING" && (
                    <button
                      className="button"
                      onClick={() =>
                        run(
                          () =>
                            change(base + "/reports/" + r.id + "/review", {
                              decision: "PUBLISHED",
                            }),
                          "Report published to residents.",
                        )
                      }
                    >
                      Approve report
                    </button>
                  )}
                  {staff && ["PENDING", "PUBLISHED"].includes(r.status) && (
                    <button
                      className="button"
                      onClick={() =>
                        run(
                          () =>
                            change(base + "/reports/" + r.id + "/review", {
                              decision: "DECLINED",
                            }),
                          "Report removed from the resident board.",
                        )
                      }
                    >
                      {r.status === "PENDING"
                        ? "Decline report"
                        : "Withdraw report"}
                    </button>
                  )}
                  {r.own && ["PENDING", "PUBLISHED"].includes(r.status) && (
                    <button
                      className="button"
                      onClick={() =>
                        run(
                          () => change(base + "/reports/" + r.id + "/resolve"),
                          "Report resolved.",
                        )
                      }
                    >
                      Mark resolved
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
          {tab === "Verified contacts" && (
            <div className="stack">
              <h3>Verified contacts</h3>
              {staff && (
                <>
                  <Field label="Contact to edit">
                    <select
                      value={contactId}
                      onChange={(e) => setContactId(Number(e.target.value))}
                    >
                      <option value={0}>New contact</option>
                      {data.contacts.map((c) => (
                        <option value={c.id} key={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <ContactForm
                    key={contactId}
                    contact={data.contacts.find((c) => c.id === contactId)}
                    run={run}
                    done={() => setContactId(0)}
                  />
                </>
              )}
              {data.contacts.length === 0 && (
                <p>No verified contacts have been published.</p>
              )}
              {data.contacts.map((c) => (
                <article className="entry" key={c.id}>
                  <h4>{c.label}</h4>
                  <a href={"tel:" + c.phone.replace(/[^+0-9]/g, "")}>
                    {c.phone}
                  </a>
                  <p>
                    Verified {dateLabel(c.verifiedOn)}
                    {staff
                      ? " · " + (c.published ? "Published" : "Hidden")
                      : ""}
                  </p>
                </article>
              ))}
            </div>
          )}
          {tab === "Notifications" && (
            <div className="stack">
              <h3>Notifications</h3>
              {!data.notifications?.length && <p>No notifications yet.</p>}
              {data.notifications?.map((n) => (
                <article className="entry" key={n.key}>
                  <h4>{n.title}</h4>
                  <small>
                    {dateLabel(n.occurredAt, true)} ·{" "}
                    {n.read ? "Read" : "Unread"}
                  </small>
                  {!n.read && (
                    <p>
                      <button
                        className="button"
                        onClick={() =>
                          run(
                            () =>
                              change(
                                base +
                                  "/notifications/" +
                                  encodeURIComponent(n.key) +
                                  "/read",
                              ),
                            "Notification marked as read.",
                          )
                        }
                      >
                        Mark as read
                      </button>
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
          {tab === "Visitor passes" && data.visitorPreview && (
            <div className="stack">
              <h3>Local visitor-pass preview</h3>
              <p>
                Development passes demonstrate verification within this local
                installation.
              </p>
              {staff ? (
                <>
                  <form onSubmit={verify} className="form-grid">
                    <Field label="Scanned or pasted pass token">
                      <input
                        name="token"
                        required
                        minLength={36}
                        maxLength={36}
                        autoComplete="off"
                      />
                    </Field>
                    <button className="button primary">
                      Verify local pass
                    </button>
                  </form>
                  {verified !== null && (
                    <p role="status">
                      {verified
                        ? "Valid local pass."
                        : "Invalid or expired local pass."}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <form onSubmit={issue} className="form-grid">
                    <Field label="Valid for">
                      <select name="minutes">
                        <option value={30}>30 minutes</option>
                        <option value={60}>1 hour</option>
                        <option value={240}>4 hours</option>
                        <option value={1440}>24 hours</option>
                      </select>
                    </Field>
                    <button className="button primary">
                      Create local pass
                    </button>
                  </form>
                  {issued &&
                    data.passes?.some(
                      (p) => p.id === issued.id && p.status === "VALID",
                    ) && (
                      <article className="entry">
                        <h4>Local pass {issued.id}</h4>
                        <QRCodeSVG
                          value={issued.token}
                          size={160}
                          marginSize={4}
                          title="Local visitor pass token"
                        />
                        <p>Copy the token before leaving this page.</p>
                        <code style={{ overflowWrap: "anywhere" }}>
                          {issued.token}
                        </code>
                      </article>
                    )}
                  {!data.passes?.length && <p>You have no local passes.</p>}
                  {data.passes?.map((p) => (
                    <article className="entry" key={p.id}>
                      <h4>Pass {p.id}</h4>
                      <p>
                        {titles(p.status)} · Expires{" "}
                        {dateLabel(p.expiresAt, true)}
                      </p>
                      {p.status === "VALID" && (
                        <button
                          className="button"
                          onClick={() =>
                            run(
                              () =>
                                change(base + "/passes/" + p.id + "/revoke"),
                              "Local pass revoked.",
                            )
                          }
                        >
                          Revoke pass
                        </button>
                      )}
                    </article>
                  ))}
                </>
              )}
            </div>
          )}
        </fieldset>
      )}
    </section>
  );
}
