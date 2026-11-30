import Board from "../../components/Board";
import { Heading } from "../../components/Common";
export const metadata = { title: "Notices" };
export default function Page() {
  return (
    <section className="shell subpage">
      <Heading label="From the society office" title="Notice board">
        Published announcements for the Kallyanpur Housing Estate community.
      </Heading>
      <Board type="notices" />
    </section>
  );
}
