"use client";
import { useState, type FormEvent } from "react";
import { change, titles, useResource } from "../lib/api";
import { Field, ServiceState } from "./Common";

const labels = {RESIDENTS:"Resident records and applications", VACANCIES:"Vacancy management",
  CONTENT:"Notices, events, galleries and heritage", MAINTENANCE:"Maintenance", SERVICES:"Community services"};
type Member = {id:number; fullName:string; phone:string; permissions:string; status:string; version:number};
function Permissions({value=""}: {value?:string}) {
  return <fieldset className="full"><legend>Office permissions</legend>
    {Object.entries(labels).map(([key,label]) => <label className="check-label" key={key}>
      <input type="checkbox" name="permissions" value={key} defaultChecked={value.split(",").includes(key)} />{label}
    </label>)}
  </fieldset>;
}
export default function StaffAccounts() {
  const list=useResource<Member[]>("/admin/staff");
  const [busy,setBusy]=useState(false), [message,setMessage]=useState("");
  const [code,setCode]=useState<{id:number;value:string}|null>(null);
  async function run(work:()=>Promise<unknown>,success:string) {
    setBusy(true); setCode(null); setMessage("");
    try { await work(); setMessage(success); list.reload(); }
    catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }
  function save(e:FormEvent<HTMLFormElement>,member?:Member) {
    e.preventDefault();
    const form=e.currentTarget, fields=new FormData(form), permissions=fields.getAll("permissions");
    void run(async () => {
      if (member) await change("/admin/staff/"+member.id,{permissions,suspended:fields.has("suspended"),version:member.version},"PUT");
      else {
        await change("/admin/staff",{fullName:fields.get("fullName"),phone:fields.get("phone"),permissions});
        form.reset();
      }
    },member ? "Staff access updated." : "Staff account created. Verify identity to issue an activation code.");
  }
  return <section className="section-space"><h2>Office staff</h2>
    <details><summary>Add a staff account</summary>
      <form className="form-grid" onSubmit={e=>save(e)}>
        <Field label="Staff name"><input name="fullName" required maxLength={100} /></Field>
        <Field label="Staff mobile number"><input name="phone" type="tel" required maxLength={28} /></Field>
        <Permissions /><button className="secondary" disabled={busy}>Create staff account</button>
      </form></details>
    {message && <p role="status">{message}</p>}
    <ServiceState {...list} />
    {list.data?.map(person=><article key={person.id} className="entry"><h3>{person.fullName}</h3>
      <p>{person.phone} · {titles(person.status)}</p>
      <details><summary>Edit staff access</summary>
        <form className="form-grid" key={person.version} onSubmit={e=>save(e,person)}>
          <Permissions value={person.permissions} />
          <label className="check-label"><input type="checkbox" name="suspended" defaultChecked={person.status==="SUSPENDED"} />Suspend access</label>
          <button className="secondary" disabled={busy}>Save staff access</button>
        </form></details>
      {person.status==="PENDING" && <form onSubmit={e=>{
        e.preventDefault();
        void run(async ()=>{
          const result=await change("/admin/staff/"+person.id+"/activation",{identityVerified:true}) as {code:string};
          setCode({id:person.id,value:result.code});
        },"Activation code issued.");
      }}>
        <label className="check-label"><input type="checkbox" required />I verified this staff member’s identity.</label>
        <button className="secondary" disabled={busy}>Issue activation code</button>
      </form>}
      {code?.id===person.id && <div><p>Use this code within 15 minutes in the portal’s Recover account tab.</p><code>{code.value}</code>
        <button type="button" className="secondary" onClick={()=>setCode(null)}>Hide code</button></div>}
    </article>)}
  </section>;
}
