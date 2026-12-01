import Link from "next/link";
export default function NotFound() {
  return <section className="shell subpage split-page"><div className="story-copy"><p className="eyebrow">KHE · Page 404</p><h1>This lane ends here.</h1><p>We couldn’t find that page. Return to the homepage or use the estate map to find your building.</p><div className="actions"><Link className="button primary" href="/">Return home</Link><Link className="secondary" href="/explore">Estate map</Link></div></div><img className="split-img" src="/photos/tree-lane.jpg" alt="A tree-lined estate lane"/></section>;
}
