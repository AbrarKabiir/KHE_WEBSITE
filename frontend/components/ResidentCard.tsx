"use client";
import { useState } from "react";
import { useResource } from "../lib/api";
import { ServiceState } from "./Common";
import type { Person } from "./Portal";

export default function ResidentCard() {
  const [show,setShow] = useState(false);
  const account = useResource<Person>(show ? "/me" : null);
  return <section className="section-space">
    <button className="secondary" aria-expanded={show} onClick={() => setShow(!show)}>
      {show ? "Hide resident ID" : "Show resident ID"}
    </button>
    {show && <>
      <ServiceState {...account} />
      {account.data?.role === "RESIDENT" && <article className="resident-card" aria-label="Resident identification card">
        <small>Kallyanpur Housing Estate</small>
        <h3>Resident identification</h3>
        <strong>{account.data.fullName}</strong>
        <p>{account.data.building} · Flat {account.data.flat}</p>
      </article>}
    </>}
  </section>;
}
