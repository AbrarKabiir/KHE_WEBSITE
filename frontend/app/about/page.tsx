import Link from "next/link";
import { HeritageTimeline } from "../../components/Heritage";
import { Heading } from "../../components/Common";
export const metadata = { title: "About the estate" };
export default function About() {
  return (
    <section className="shell subpage">
      <div className="split-page">
        <div>
          <Heading label="Kallyanpur Housing Estate" title="Since 1984.">
            Kallyanpur Housing Estate is a residential community in Dhaka,
            Bangladesh. Its twelve five-floor buildings share a mosque, a
            playground and a network of green residential lanes.
          </Heading>
          <Link className="button primary" href="/explore">
            Explore the estate
          </Link>
        </div>
        <img
          className="split-img"
          src="/photos/courtyard.jpg"
          alt="A courtyard at Kallyanpur Housing Estate"
        />
      </div>
      <article className="prose section-space">
        <HeritageTimeline />
        <h2>The society office</h2>
        <p>
          Enter the right portion of Building B-06. On the first floor, Flat 01
          is immediately to the right of that portion’s staircase. The estate
          contains 239 residential units and this one office.
        </p>
      </article>
    </section>
  );
}
