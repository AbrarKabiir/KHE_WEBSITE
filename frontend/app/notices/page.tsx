import Board from "../../components/Board";
import { Heading } from "../../components/Common";
export const metadata = { title: "Notices" };
export default function Page() {
  return (
    <section className="shell subpage">
      <div className="listing-mast notice-mast"><div><Heading label="From the society office" title="Notice board">
        Published announcements for the Kallyanpur Housing Estate community.
      </Heading></div><img src="/photos/tree-lane.jpg" alt="A quiet lane inside KHE"/></div>
      <Board type="notices" />
    </section>
  );
}
