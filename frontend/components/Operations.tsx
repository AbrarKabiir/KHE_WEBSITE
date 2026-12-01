"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  Post,
  Unit,
  Vacancy,
  useResource,
  change,
  titles,
  dateLabel,
  unitName,
} from "../lib/api";
import { Field, ServiceState } from "./Common";
import UnitFields from "./UnitFields";
import Board from "./Board";
import type { Person } from "./Portal";
import Finance from "./Finance";
import Overview from "./Overview";
import AccountSettings from "./AccountSettings";
import { HeritageDesk } from "./Heritage";
import ResidentCard from "./ResidentCard";
import CommunityServices from "./CommunityServices";
import { AlbumAdministration } from "./ManagedAlbums";
type Application = {
  id: number;
  fullName: string;
  phone: string;
  email: string | null;
  building: string;
  flat: string;
  floor: number;
  portion: Unit["portion"];
  side: Unit["side"];
  verificationDetails: string;
};
type Ticket = {
  id: number;
  title: string;
  description: string;
  category: string;
  status: string;
  submittedAt: string;
  building: string;
  flat: string;
  priority: string;
  assigneeId: number | null;
  assignedTo: string | null;
  photoIds: number[];
  history?: { status: string; response: string; occurredAt: string }[];
};
type InternalVacancy = Vacancy & {
  published: boolean;
  availability: string;
  showFlat: boolean;
};
const statuses = [
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "REJECTED",
];
const categories = [
  "Water",
  "Electricity",
  "Building maintenance",
  "Cleanliness",
  "Road or drainage",
  "Security",
  "Noise complaints",
  "Playground maintenance",
  "Other",
];
function useAction() {
  const [message, setMessage] = useState(""),
    [error, setError] = useState(false),
    [busy, setBusy] = useState(false);
  async function act(fn: () => Promise<unknown>, success: string) {
    setMessage("");
    setError(false);
    setBusy(true);
    try {
      await fn();
      setMessage(success);
      return true;
    } catch (e) {
      setError(true);
      setMessage((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    act,
    busy,
    feedback: message ? (
      <p
        className={"status " + (error ? "error" : "")}
        role={error ? "alert" : "status"}
      >
        {message}
      </p>
    ) : null,
  };
}
function Applications() {
  const list = useResource<Application[]>("/admin/applications");
  const action = useAction();
  async function review(a: Application, decision: string) {
    if (
      !window.confirm(
        (decision === "APPROVE" ? "Approve " : "Reject ") +
          a.fullName +
          " for " +
          a.building +
          " Flat " +
          a.flat +
          "?",
      )
    )
      return;
    if (
      await action.act(
        () => change("/admin/applications/" + a.id + "/review", { decision }),
        "Application reviewed.",
      )
    )
      list.reload();
  }
  return (
    <>
      <h2>Registration review</h2>
      <ServiceState {...list} />
      {action.feedback}
      <div className="stack">
        {list.data?.map((a) => (
          <article className="entry" key={a.id}>
            <h3>{a.fullName}</h3>
            <p>
              {a.building} · Flat {a.flat} · Floor {a.floor} ·{" "}
              {titles(a.portion)} portion · {a.side.toLowerCase()} of stairs
            </p>
            <p>{a.phone}</p>
            {a.email && <p>{a.email}</p>}
            <p>{a.verificationDetails}</p>
            <div className="actions">
              <button
                className="button primary"
                disabled={action.busy}
                onClick={() => review(a, "APPROVE")}
              >
                Approve
              </button>
              <button
                className="secondary"
                disabled={action.busy}
                onClick={() => review(a, "REJECT")}
              >
                Reject
              </button>
            </div>
          </article>
        ))}
      </div>
      {list.data?.length === 0 && (
        <p className="empty">No applications await verification.</p>
      )}
    </>
  );
}
function Inventory() {
  const units = useResource<Unit[]>("/units"),
    vacancies = useResource<InternalVacancy[]>("/admin/vacancies");
  const [building, setBuilding] = useState(""),
    [flat, setFlat] = useState(""),
    [state, setState] = useState("UNAVAILABLE"),
    [publish, setPublish] = useState(false),
    [show, setShow] = useState(false),
    [expires, setExpires] = useState("");
  const action = useAction();
  const item = units.data?.find(
    (u) => u.building === building && u.flat === flat,
  );
  function choose(b: string, f: string) {
    setBuilding(b);
    setFlat(f);
    const v = vacancies.data?.find((v) => v.building === b && v.flat === f);
    setState(v?.availability || "UNAVAILABLE");
    setPublish(!!v?.published);
    setShow(!!v?.showFlat);
    setExpires(v?.expiresOn || "");
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (
      !window.confirm(
        "Save the vacancy settings for " + building + " Flat " + flat + "?",
      )
    )
      return;
    if (
      await action.act(
        () =>
          change(
            "/admin/vacancies/" + building + "/" + flat,
            {
              availability: state,
              published: publish,
              showFlat: show,
              expiresOn: expires || null,
            },
            "PUT",
          ),
        "Vacancy settings saved.",
      )
    )
      vacancies.reload();
  }
  return (
    <>
      <h2>Buildings and vacancies</h2>
      <ServiceState {...units} />
      <ServiceState {...vacancies} />
      {units.data && vacancies.data && (
        <form className="form-grid" onSubmit={save}>
          <UnitFields
            units={units.data}
            building={building}
            flat={flat}
            choose={choose}
            office
          />
          {item && (
            <>
              <p className="full">
                {item.building} · {unitName(item)} ·{" "}
                {item.kind === "OFFICE" ? "Society office" : "Residential"}
              </p>
              {item.kind === "RESIDENTIAL" && vacancies.data && (
                <>
                  <Field label="Internal availability">
                    <select
                      value={state}
                      onChange={(e) => {
                        setState(e.target.value);
                        if (e.target.value !== "AVAILABLE_FOR_RENT")
                          setPublish(false);
                      }}
                    >
                      {[
                        "OCCUPIED",
                        "VACANT",
                        "AVAILABLE_FOR_RENT",
                        "UNDER_MAINTENANCE",
                        "UNAVAILABLE",
                      ].map((v) => (
                        <option key={v} value={v}>
                          {titles(v)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Listing expiry">
                    <input
                      type="date"
                      required={publish}
                      value={expires}
                      onChange={(e) => setExpires(e.target.value)}
                    />
                  </Field>
                  <label className="check-label">
                    <input
                      type="checkbox"
                      disabled={state !== "AVAILABLE_FOR_RENT"}
                      checked={publish}
                      onChange={(e) => setPublish(e.target.checked)}
                    />
                    Publish rental availability
                  </label>
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={show}
                      onChange={(e) => setShow(e.target.checked)}
                    />
                    Show flat number publicly
                  </label>
                  <div className="full">
                    <button className="button primary" disabled={action.busy}>
                      Save settings
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </form>
      )}
      {action.feedback}
    </>
  );
}
function Maintenance({ staff }: { staff: boolean }) {
  const base = staff ? "/admin/requests" : "/resident/requests",
    list = useResource<Ticket[]>(base);
  const action = useAction();
  const assignees = useResource<{id: number; name: string}[]>(staff ? "/admin/requests/assignees" : null);
  const priorities = ["LOW", "NORMAL", "HIGH", "URGENT"];
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const tickets = list.data?.filter(t => (!priorityFilter || t.priority === priorityFilter)
    && (!statusFilter || t.status === statusFilter) && (!assigneeFilter || String(t.assigneeId) === assigneeFilter));
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = new FormData(form);
    const photos = fields.getAll("photos").filter((v): v is File => v instanceof File && v.size > 0);
    fields.delete("photos");
    const request = Object.fromEntries(fields);
    const payload = new FormData();
    if (photos.length) {
      payload.set("request", new Blob([JSON.stringify(request)], {type:"application/json"}));
      for (const photo of photos) payload.append("photos",photo);
    }
    if (
      await action.act(
        () => change(base, photos.length ? payload : request),
        "Request submitted.",
      )
    ) {
      form.reset();
      list.reload();
    }
  }
  async function update(e: FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = new FormData(form);
    if (
      await action.act(
        () =>
          change(
            base + "/" + id + "/updates",
            {...Object.fromEntries(fields), assigneeId: fields.get("assigneeId") ? Number(fields.get("assigneeId")) : null,
              clearAssignment: fields.has("assigneeId") && !fields.get("assigneeId")},
          ),
        "Response saved.",
      )
    ) {
      form.reset();
      list.reload();
    }
  }
  return (
    <>
      <h2>Maintenance requests</h2>
      {!staff && (
        <form onSubmit={submit} className="form-grid">
          <Field label="Title">
            <input name="title" maxLength={140} required />
          </Field>
          <Field label="Category">
            <select name="category">
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field full label="Description">
            <textarea required name="description" maxLength={2000} />
          </Field>
          <Field label="Priority"><select name="priority" defaultValue="NORMAL">
            {priorities.map(p => <option value={p} key={p}>{titles(p)}</option>)}
          </select></Field>
          <Field label="Photographs (optional)">
            <input type="file" name="photos" accept="image/jpeg,image/png" multiple />
            <small>JPEG or PNG, up to 4 MB per image and under 5 MB in total.</small>
          </Field>
          <div className="full">
            <button disabled={action.busy} className="button primary">
              Submit request
            </button>
          </div>
        </form>
      )}
      {action.feedback}
      <ServiceState {...list} />
      {staff && <>
        <ServiceState {...assignees} />
        <div className="filters">
          <Field label="Filter by priority"><select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
            <option value="">All priorities</option>{priorities.map(p => <option key={p} value={p}>{titles(p)}</option>)}
          </select></Field>
          <Field label="Filter by status"><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>{["SUBMITTED", ...statuses].map(s => <option key={s} value={s}>{titles(s)}</option>)}
          </select></Field>
          <Field label="Filter by assignee"><select value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)}>
            <option value="">All staff</option><option value="null">Unassigned</option>
            {assignees.data?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select></Field>
        </div>
      </>}
      <div className="stack section-space">
        {tickets?.map((t) => (
          <article className="entry" key={t.id}>
            <div className="meta">
              {titles(t.status)} · {dateLabel(t.submittedAt)} · {t.building}/
              {t.flat}
            </div>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
            <p className="meta">{titles(t.priority || "NORMAL")} priority · {t.assignedTo || "Unassigned"}</p>
            {t.photoIds?.map((id,index) => <p key={id}><a href={"/api" + base + "/photos/" + id}>View photograph {index + 1}</a></p>)}
            {t.history?.map((h, i) => (
              <p key={i} className="meta">
                {dateLabel(h.occurredAt, true)} · {titles(h.status)} ·{" "}
                {h.response}
              </p>
            ))}
            {staff && (
              <form className="form-grid" onSubmit={(e) => update(e, t.id)}>
                <Field label="New status">
                  <select
                    defaultValue={
                      t.status === "SUBMITTED" ? "UNDER_REVIEW" : t.status
                    }
                    name="status"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {titles(s)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Response">
                  <input name="response" maxLength={1000} required />
                </Field>
                <Field label="Request priority"><select name="priority" defaultValue={t.priority}>
                  {priorities.map(p => <option key={p} value={p}>{titles(p)}</option>)}
                </select></Field>
                <Field label="Assigned staff"><select name="assigneeId" key={assignees.data ? "ready" : "loading"}
                  disabled={!assignees.data} defaultValue={t.assigneeId ?? ""}>
                  <option value="">Unassigned</option>
                  {t.assigneeId && !assignees.data?.some(u => u.id === t.assigneeId) &&
                    <option value={t.assigneeId}>{t.assignedTo} (inactive)</option>}
                  {assignees.data?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select></Field>
                <button className="secondary" disabled={action.busy}>
                  Save update
                </button>
              </form>
            )}
          </article>
        ))}
        {tickets?.length === 0 && (
          <p className="empty">{list.data?.length ? "No requests match these filters." : "No service requests."}</p>
        )}
      </div>
    </>
  );
}
const dateInput = (s: string | null) =>
  s
    ? new Date(new Date(s).getTime() + 21600000).toISOString().slice(0, 16)
    : "";
function Posts() {
  const list = useResource<Post[]>("/admin/posts"),
    action = useAction();
  const [edit, setEdit] = useState<Post | null>(null),
    [type, setType] = useState("NOTICE"),
    [revision, setRevision] = useState(0);
  const albums = useResource<{id: number; title: string}[]>(type === "EVENT" ? "/admin/gallery/albums" : null);
  function select(p: Post | null) {
    setEdit(p);
    setType(p?.type || "NOTICE");
    setRevision((i) => i + 1);
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const local = (k: string) =>
      d.get(k) ? new Date(String(d.get(k)) + ":00+06:00").toISOString() : null;
    const body = {
      type,
      title: d.get("title"),
      description: d.get("description"),
      category: d.get("category"),
      priority: d.get("priority") || "NORMAL",
      pinned: d.has("pinned"),
      rsvpEnabled: d.has("rsvpEnabled"),
      albumId: d.get("albumId") ? Number(d.get("albumId")) : null,
      location: d.get("location") || null,
      published: d.has("published"),
      publicVisible: d.has("publicVisible"),
      publishAt: local("publishAt"),
      expiresAt: local("expiresAt"),
      startsAt: local("startsAt"),
      endsAt: local("endsAt"),
    };
    if (
      body.published &&
      body.publicVisible &&
      !window.confirm(
        "Publish this content to the public website on the selected date?",
      )
    )
      return;
    if (
      await action.act(
        () =>
          change(
            "/admin/posts" + (edit ? "/" + edit.id : ""),
            body,
            edit ? "PUT" : "POST",
          ),
        "Content saved.",
      )
    ) {
      select(null);
      list.reload();
    }
  }
  return (
    <>
      <h2>Notices and events</h2>
      <form className="form-grid" key={revision} onSubmit={save}>
        <Field label="Content type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="NOTICE">Notice</option>
            <option value="EVENT">Event</option>
          </select>
        </Field>
        <Field label="Category">
          <input
            name="category"
            required
            maxLength={80}
            defaultValue={edit?.category}
          />
        </Field>
        <Field full label="Title">
          <input
            name="title"
            required
            maxLength={160}
            defaultValue={edit?.title}
          />
        </Field>
        <Field full label="Description">
          <textarea
            name="description"
            required
            defaultValue={edit?.description}
          />
        </Field>
        <Field label="Publish at (Dhaka time)">
          <input
            type="datetime-local"
            required
            name="publishAt"
            defaultValue={dateInput(
              edit?.publishAt || new Date().toISOString(),
            )}
          />
        </Field>
        <Field label="Expires at (optional)">
          <input
            type="datetime-local"
            name="expiresAt"
            defaultValue={dateInput(edit?.expiresAt || null)}
          />
        </Field>
        {type === "EVENT" && (
          <>
            <Field label="Starts at (Dhaka time)">
              <input
                required
                name="startsAt"
                type="datetime-local"
                defaultValue={dateInput(edit?.startsAt || null)}
              />
            </Field>
            <Field label="Ends at (Dhaka time)">
              <input
                required
                name="endsAt"
                type="datetime-local"
                defaultValue={dateInput(edit?.endsAt || null)}
              />
            </Field>
            <Field label="Location">
              <input name="location" defaultValue={edit?.location || ""} />
            </Field>
            <Field label="Album after the event">
              <select name="albumId" key={albums.data ? "loaded" : "loading"} defaultValue={edit?.albumId || ""}>
                <option value="">No linked album</option>
                {albums.data?.map(album => <option key={album.id} value={album.id}>{album.title}</option>)}
              </select>
            </Field>
            <ServiceState {...albums} />
            <label className="check-label">
              <input type="checkbox" name="rsvpEnabled" defaultChecked={edit?.rsvpEnabled} />
              Accept resident RSVPs until the event starts
            </label>
          </>
        )}
        {type === "NOTICE" && <>
          <Field label="Priority">
            <select name="priority" defaultValue={edit?.priority ?? "NORMAL"}>
              <option value="NORMAL">Normal</option>
              <option value="IMPORTANT">Important</option>
              <option value="EMERGENCY">Emergency</option>
            </select>
          </Field>
          <label className="check-label">
            <input name="pinned" type="checkbox" defaultChecked={edit?.pinned} />
            Pin to the notice board
          </label>
        </>}
        <label className="check-label">
          <input
            name="published"
            type="checkbox"
            defaultChecked={edit?.published}
          />
          Publish on schedule
        </label>
        <label className="check-label">
          <input
            name="publicVisible"
            type="checkbox"
            defaultChecked={edit?.publicVisible}
          />
          Public visibility
        </label>
        <div className="full actions">
          <button className="button primary" disabled={action.busy || (type === "EVENT" && !albums.data)}>
            Save {type.toLowerCase()}
          </button>
          {edit && (
            <button
              type="button"
              className="secondary"
              onClick={() => select(null)}
            >
              Cancel editing
            </button>
          )}
        </div>
      </form>
      {action.feedback}
      <ServiceState {...list} />
      <div className="stack section-space">
        {list.data?.map((p) => (
          <article className="entry" key={p.id}>
            <small>
              {p.published ? "Scheduled or published" : "Draft"} ·{" "}
              {p.publicVisible ? "Public" : "Resident only"}
            </small>
            <h3>{p.title}</h3>
            {p.type === "EVENT" && (p.rsvpEnabled || !!p.rsvpCount) && <p>{p.rsvpCount ?? 0} attending</p>}
            {p.type === "NOTICE" && <details>
              <summary>Notice PDF{p.hasPdf ? " (attached)" : ""}</summary>
              {p.hasPdf && <div className="actions">
                <a href={"/api/admin/notices/" + p.id + "/pdf"}>Download PDF</a>
                <button type="button" className="secondary" disabled={action.busy} onClick={async () => {
                  if (await action.act(() => change("/admin/notices/" + p.id + "/pdf", undefined, "DELETE"), "Attachment removed.")) list.reload();
                }}>Remove PDF</button>
              </div>}
              <form className="actions" onSubmit={async e => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                if (await action.act(() => change("/admin/notices/" + p.id + "/pdf", form), "Attachment saved.")) list.reload();
              }}>
                <Field label="PDF document (up to 4 MB)"><input required type="file" name="file" accept="application/pdf,.pdf" /></Field>
                <button className="secondary" disabled={action.busy}>{p.hasPdf ? "Replace PDF" : "Attach PDF"}</button>
              </form>
            </details>}
            <button className="secondary" onClick={() => select(p)}>
              Edit
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
export default function Operations({ user }: { user: Person }) {
  const staff = user.role !== "RESIDENT";
  const officeAreas: Record<string,string> = {"Buildings":"VACANCIES","Applications":"RESIDENTS","Notices & events":"CONTENT",
    "Gallery":"CONTENT","Heritage":"CONTENT","Services":"SERVICES","Maintenance":"MAINTENANCE"};
  const tabs = staff
    ? [
        "Overview",
        "Buildings",
        "Applications",
        "Notices & events",
        "Gallery",
        "Heritage",
        "Services",
        "Maintenance",
        "Settings",
        ...(user.role === "SUPER_ADMIN" ? ["Finance"] : []),
      ].filter(label => user.role === "SUPER_ADMIN" || !officeAreas[label] || user.permissions?.split(",").includes(officeAreas[label]))
    : [
        "Overview",
        "My flat",
        "Maintenance",
        "Notices",
        "Events",
        "Heritage",
        "Bills & payments",
        "Services",
        "Settings",
      ];
  const [tab, setTab] = useState(tabs[0]);
  const units = useResource<Unit[]>(
    !staff && tab === "My flat" ? "/units" : null,
  );
  const u = units.data?.find(
    (u) => u.building === user.building && u.flat === user.flat,
  );
  return (
    <div className="section-space operations-workspace">
      <div className="tabs operations-nav" role="group" aria-label="Workspace sections">
        {tabs.map((t) => (
          <button
            key={t}
            className="tab"
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="panel">
        {tab === "Services" ? (
          <CommunityServices staff={staff} />
        ) : tab === "Overview" ? (
          <Overview user={user} />
        ) : tab === "Settings" ? (
          <AccountSettings user={user} />
        ) : tab === "Heritage" ? (
          <HeritageDesk staff={staff} />
        ) : tab === "Gallery" ? (
          <AlbumAdministration />
        ) : tab === "Applications" ? (
          <Applications />
        ) : tab === "Buildings" ? (
          <Inventory />
        ) : tab === "Maintenance" ? (
          <Maintenance staff={staff} />
        ) : tab === "Notices & events" ? (
          <Posts />
        ) : tab === "Finance" || tab === "Bills & payments" ? (
          <Finance staff={staff} />
        ) : tab === "My flat" ? (
          <>
            <h2>My flat</h2>
            <ServiceState {...units} />
            {u && (
              <p>
                {u.building} · {unitName(u)}
              </p>
            )}
            <p className="meta">Active resident account · {user.phone}</p>
            <ResidentCard />
          </>
        ) : (
          <Board resident type={tab === "Notices" ? "notices" : "events"} />
        )}
      </div>
    </div>
  );
}
