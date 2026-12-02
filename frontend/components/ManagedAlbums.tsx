"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { change, useResource } from "../lib/api";
import { Field, ServiceState } from "./Common";

type Photo = { id: number; caption: string; consent: boolean; published: boolean };
export type Album = { id: number; title: string; published: boolean; photos: Photo[] };
const admin = "/admin/gallery";
const media = (id: number, office = false) => "/api/" + (office ? "admin/" : "") + "gallery/photos/" + id;

export function ManagedAlbums() {
  const albums = useResource<Album[]>("/gallery/albums");
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (albums.data && /^album-\d+$/.test(id)) document.getElementById(id)?.scrollIntoView();
  }, [albums.data]);
  if (!albums.loading && !albums.error && !albums.data?.length) return null;
  return <section className="section-space" aria-label="Society photo albums">
    <h2>Society albums</h2>
    <ServiceState {...albums} />
    {albums.data?.map(album => <article className="section-space" id={"album-" + album.id} key={album.id}>
      <h3>{album.title}</h3>
      <div className="gallery-grid">
        {album.photos.map(photo => <figure key={photo.id}>
          <a href={media(photo.id)} aria-label={"Open photograph: " + photo.caption}>
            <img src={media(photo.id)} loading="lazy" alt={photo.caption} />
          </a>
          <figcaption>{photo.caption}</figcaption>
        </figure>)}
      </div>
    </article>)}
  </section>;
}

export function AlbumAdministration() {
  const albums = useResource<Album[]>(admin + "/albums");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function save(request: () => Promise<unknown>, success: string, form?: HTMLFormElement) {
    setBusy(true);
    setMessage("");
    try {
      await request();
      form?.reset();
      setMessage(success);
      setError(false);
      albums.reload();
    } catch (problem) {
      setError(true);
      setMessage(problem instanceof Error ? problem.message : "The update could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  function createAlbum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = new FormData(form).get("title");
    void save(() => change(admin + "/albums", { title }), "Private album created.", form);
  }

  function uploadPhoto(event: FormEvent<HTMLFormElement>, id: number) {
    event.preventDefault();
    const form = event.currentTarget;
    const upload = new FormData(form);
    const photo = upload.get("file");
    if (!(photo instanceof File) || photo.size === 0 || photo.size > 4 * 1024 * 1024) {
      setError(true);
      setMessage("Select a JPEG or PNG of up to 4 MiB.");
      return;
    }
    void save(() => change(admin + "/albums/" + id + "/photos", upload), "Photograph added for review.", form);
  }

  function reviewPhoto(event: FormEvent<HTMLFormElement>, id: number) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const consent = data.has("consent"), published = data.has("published");
    if (published && !consent) {
      setError(true);
      setMessage("Confirm permission before approving the photograph for publication.");
      return;
    }
    void save(() => change(admin + "/photos/" + id + "/review", { consent, published }, "PUT"), "Photograph review saved.");
  }

  return <>
    <h2>Photo albums</h2>
    <form className="form-grid" onSubmit={createAlbum}>
      <Field label="New album title"><input name="title" required maxLength={120} /></Field>
      <div><button className="button primary" disabled={busy}>Create private album</button></div>
    </form>
    {message && <p className={"status" + (error ? " error" : "")} role={error ? "alert" : "status"}>{message}</p>}
    <ServiceState {...albums} />
    <div className="stack section-space">
      {albums.data?.map(album => <section key={album.id} className="entry">
        <h3>{album.title}</h3>
        <p>{album.published ? "Public album. Approved photos appear in Memories." : "Private album. Only office staff can see these photographs."}</p>
        <button className="secondary" disabled={busy} onClick={() => void save(
          () => change(admin + "/albums/" + album.id, { published: !album.published }, "PUT"),
          album.published ? "Album made private." : "Album published."
        )}>{album.published ? "Make album private" : "Publish album"}</button>
        <form className="form-grid section-space" onSubmit={event => uploadPhoto(event, album.id)}>
          <Field label="Photograph (JPEG or PNG, up to 4 MiB)"><input type="file" accept="image/jpeg,image/png" required name="file" /></Field>
          <Field label="Describe the photograph"><input maxLength={240} required name="caption" /></Field>
          <div><button disabled={busy} className="secondary">Upload for review</button></div>
        </form>
        {album.photos.map(photo => <form key={photo.id} className="stack section-space" onSubmit={event => reviewPhoto(event, photo.id)}>
          <img src={media(photo.id, true)} alt={photo.caption} loading="lazy" style={{maxWidth:"min(100%, 320px)",maxHeight:220,objectFit:"contain"}} />
          <strong>{photo.caption}</strong>
          <label className="check-label"><input type="checkbox" name="consent" defaultChecked={photo.consent} />I have confirmed permission to publish this photograph, including guardian consent where applicable.</label>
          <label className="check-label"><input type="checkbox" name="published" defaultChecked={photo.published} />Approve for public display when this album is public.</label>
          <div><button className="secondary" disabled={busy}>Save photo review</button></div>
        </form>)}
      </section>)}
    </div>
  </>;
}
