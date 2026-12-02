import { Shell, PageHero } from "../../components/sanctuary/PublicLayout";
import Board from "../../components/Board";
export const metadata = { title: "Events" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <PageHero
          tone="forest"
          eyebrow="Events"
          title="Gather on"
          italic="the field."
          lead="Programmes, tournaments and celebrations across the estate."
          crumbs={[
            { label: "Home", to: "/" },
            { label: "Community", to: "/community" },
            { label: "Events" },
          ]}
        />
        <section className="bg-ivory py-16 md:py-24">
          <Shell>
            <Board type="events" featured />
          </Shell>
        </section>
      </div>
    </div>
  );
}
