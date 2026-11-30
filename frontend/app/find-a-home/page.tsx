import Rentals from "../../components/Rentals";
import { Heading } from "../../components/Common";
export const metadata = { title: "Find a home" };
export default function Page() {
  return (
    <section className="shell subpage">
      <Heading label="Office-verified availability" title="Find a home">
        Browse published rental openings by building, floor and portion. For
        enquiries, visit the society office at B-06, Flat 01.
      </Heading>
      <Rentals />
    </section>
  );
}
