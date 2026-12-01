"use client";
import Link from "next/link";
export default function ErrorPage({retry}: {error: Error & {digest?:string}; retry: () => void}) {
  return <section className="shell subpage story-copy"><p className="eyebrow">Kallyanpur Housing Estate</p><h1>This page couldn’t load.</h1><p>Try opening the page again or return to the estate homepage.</p><div className="actions"><button className="button primary" onClick={retry}>Try again</button><Link className="secondary" href="/">Return home</Link></div></section>;
}
