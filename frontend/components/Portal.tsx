"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { api, ApiError, change, useResource, Unit } from "../lib/api";
import { Field, Heading, ServiceState } from "./Common";
import UnitFields from "./UnitFields";
import Operations from "./Operations";
import { useDemoPreview } from "./DemoPreview";
export type Person = {
  fullName: string;
  phone: string;
  building: string | null;
  flat: string | null;
  role: "RESIDENT" | "OFFICE_STAFF" | "SUPER_ADMIN";
  permissions?: string | null;
};
export default function Portal() {
  const demo = useDemoPreview();
  const [user, setUser] = useState<Person | null>(null),
    [loading, setLoading] = useState(true),
    [offline, setOffline] = useState(""),
    [refresh, retry] = useState(0),
    [mode, setMode] = useState("Sign in"),
    [feedback, setFeedback] = useState(""),
    [problem, setProblem] = useState(""),
    [busy, setBusy] = useState(false),
    [building, setBuilding] = useState(""),
    [flat, setFlat] = useState("");
  const units = useResource<Unit[]>(
    mode === "Register" && !user ? "/units" : null,
  );
  useEffect(() => {
    let current = true;
    setLoading(true);
    setOffline("");
    api<Person>("/me")
      .then((p) => {
        if (current) setUser(p);
      })
      .catch((e: ApiError) => {
        if (current && e.status !== 401) setOffline(e.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [refresh]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    setBusy(true);
    setFeedback("");
    setProblem("");
    try {
      if (mode === "Sign in") {
        await change(
          "/login",
          new URLSearchParams({
            username: String(data.get("phone")),
            password: String(data.get("password")),
            otp: String(data.get("otp") || ""),
          }),
        );
        setUser(await api<Person>("/me"));
      } else if (mode === "Recover account") {
        await change("/recovery", {phone:data.get("phone"),code:String(data.get("code")).trim(),newPassword:data.get("password")});
        setFeedback("Password reset. Sign in with your new password.");
        setMode("Sign in");
        form.reset();
      } else {
        await change("/register", {
          ...Object.fromEntries(data),
          building,
          flat,
          acceptedTerms: data.get("acceptedTerms") === "on",
        });
        setFeedback(
          "Your application has been submitted for office verification.",
        );
        setMode("Sign in");
        form.reset();
        setBuilding("");
        setFlat("");
      }
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function enterDemo(seat: "resident" | "office") {
    setBusy(true);
    setProblem("");
    setFeedback("");
    try {
      const credentials = await change("/demo/access", new URLSearchParams({ seat })) as {username:string; password:string; otp:string};
      await change("/login", new URLSearchParams(credentials));
      setUser(await api<Person>("/me"));
    } catch (e) {
      setProblem(e instanceof ApiError && e.status === 429 ? "The office authenticator is renewing. Try again in 30 seconds." : (e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    try {
      await change("/logout");
      setUser(null);
      setFeedback("You have signed out.");
      setProblem("");
      setMode("Sign in");
    } catch (e) {
      setProblem((e as Error).message);
    }
  }
  if (user)
    return (
      <section className="shell subpage">
        <Heading
          label={
            user.role === "RESIDENT"
              ? "Resident portal"
              : "Society administration"
          }
          title={"Welcome, " + user.fullName + "."}
        >
          {user.building
            ? user.building + " · Flat " + user.flat
            : "Society office · B-06, Flat 01"}
        </Heading>
        <button className="secondary" onClick={logout}>
          Sign out
        </button>
        {problem && (
          <p role="alert" className="error">
            {problem}
          </p>
        )}
        <Operations user={user} />
      </section>
    );
  return (
    <section className="shell subpage account-layout">
      <Heading label="Society services" title="Resident portal">
        Sign in to your verified account, or submit your flat details for the
        society office to review.
      </Heading>
      {loading ? (
        <p role="status">Checking session…</p>
      ) : (
        <>
          {offline && (
            <ServiceState
              error={offline}
              loading={false}
              reload={() => retry((i) => i + 1)}
            />
          )}
          {demo && <aside className="demo-desk" id="demo-access"><p className="eyebrow">Local demonstration</p><h2>Try the society services.</h2><p>Explore sample bills, maintenance requests and office approvals. Payments are simulated.</p><div className="actions">
            <button type="button" disabled={busy} className="button primary" onClick={() => enterDemo("resident")}>Enter resident demo</button>
            <button type="button" disabled={busy} className="secondary" onClick={() => enterDemo("office")}>Enter office demo</button>
          </div></aside>}
          <div className="panel">
            <div className="tabs">
              {["Sign in", "Register", "Recover account"].map((m) => (
                <button
                  key={m}
                  aria-pressed={mode === m}
                  className="tab"
                  onClick={() => {
                    setMode(m);
                    setProblem("");
                    setFeedback("");
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
            <form key={mode} onSubmit={submit} className="form-grid">
              {mode === "Recover account" && <>
                <p className="full">Enter the one-time code issued by the society office for resident recovery or staff activation. The office is at B-06, Flat 01.</p>
                <Field label="Recovery code"><input required name="code" autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} /></Field>
              </>}
              {mode === "Register" && (
                <>
                  <Field label="Full name">
                    <input
                      name="fullName"
                      autoComplete="name"
                      maxLength={100}
                      required
                    />
                  </Field>
                  <Field label="Email (optional)">
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      maxLength={254}
                    />
                  </Field>
                </>
              )}
              <Field label="Phone number">
                <input
                  name="phone"
                  type="tel"
                  autoComplete="username"
                  placeholder="01XXXXXXXXX"
                  required
                />
              </Field>
              <Field
                label={
                  mode === "Sign in"
                    ? "Password"
                    : "Password (at least 12 characters)"
                }
              >
                <input
                  name="password"
                  type="password"
                  autoComplete={
                    mode === "Sign in" ? "current-password" : "new-password"
                  }
                  minLength={mode === "Sign in" ? undefined : 12}
                  required
                />
              </Field>
              {mode === "Sign in" && <details className="full"><summary>Staff authenticator</summary>
                <Field label="Six-digit authenticator code"><input name="otp" inputMode="numeric" pattern="[0-9]{6}"
                  maxLength={6} autoComplete="one-time-code" /></Field>
              </details>}
              {mode === "Register" && (
                <>
                  <div className="full">
                    <ServiceState {...units} />
                  </div>
                  <UnitFields
                    units={units.data || []}
                    building={building}
                    flat={flat}
                    choose={(b, f) => {
                      setBuilding(b);
                      setFlat(f);
                    }}
                  />
                  <Field full label="Details for office verification">
                    <textarea
                      name="verificationDetails"
                      required
                      maxLength={400}
                      placeholder="Details the office can match to its residency records"
                    />
                  </Field>
                  <label className="check-label full">
                    <input type="checkbox" required name="acceptedTerms" />
                    <span>
                      I accept the{" "}
                      <Link href="/information" target="_blank">
                        privacy policy and terms
                      </Link>
                      .
                    </span>
                  </label>
                </>
              )}
              <div className="full">
                <button
                  className="button primary"
                  disabled={busy || (mode === "Register" && !flat)}
                >
                  {busy
                    ? "Submitting…"
                    : mode === "Sign in"
                      ? "Sign in"
                      : mode === "Recover account" ? "Reset password" : "Submit for verification"}
                </button>
              </div>
            </form>
            {feedback && (
              <p className="status" role="status">
                {feedback}
              </p>
            )}
            {problem && (
              <p className="status error" role="alert">
                {problem}
              </p>
            )}
            <p className="meta" style={{ marginTop: 18 }}>
              For account assistance, visit the office at B-06, Flat 01.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
