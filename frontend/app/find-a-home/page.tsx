import Link from "next/link";
import Rentals from "../../components/Rentals";
import { Heading } from "../../components/Common";
export const metadata = { title: "Find a home" };
export default function Page() {
  return (
    <section className="shell subpage">
      <div className="listing-mast"><div><Heading label="Office-verified availability" title="Find a home">
        Browse published rental openings by building, floor and portion. For
        enquiries, visit the society office at B-06, Flat 01.
      </Heading><Link className="journal-link" href="/explore">Explore the estate map</Link></div><img src="/photos/residences.jpg" alt="The estate’s residential buildings"/></div>
      <Rentals />
    </section>
  );
}
