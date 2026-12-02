import { Shell, PageHero, Button } from "../../components/sanctuary/PublicLayout";
import EstatePlan from "../../components/sanctuary/EstatePlan";
export const metadata = { title: "Contact & Office" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <PageHero
          tone="forest"
          eyebrow="Contact & Office"
          title="Find us at"
          italic="Building 06, Flat 01."
          lead="The society office is on the first floor, to the right of the right portion’s staircase."
          crumbs={[{ label: "Home", to: "/" }, { label: "Contact & Office" }]}
        />
        <section className="bg-ivory py-16 md:py-24">
          <Shell>
            <div className="grid gap-12 lg:grid-cols-2">
              <EstatePlan showOffice highlight={["B-06"]} />
              <div>
                <h2 className="display text-[48px]">Visit the office</h2>
                <p className="my-6">
                  Speak with the office about rental enquiries, resident verification or
                  contributing a photograph.
                </p>
                <Button href="/explore?building=B-06&floor=1&flat=01" arrow>
                  Locate the office
                </Button>
              </div>
            </div>
          </Shell>
        </section>
      </div>
    </div>
  );
}
