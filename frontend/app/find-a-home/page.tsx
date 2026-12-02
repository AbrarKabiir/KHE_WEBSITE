import { Shell } from "../../components/sanctuary/PublicLayout";
import { SplitText } from "../../components/sanctuary/motion";
import Rentals from "../../components/Rentals";
export const metadata = { title: "Find a Home" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        {" "}
        <section data-nav="light" className="paper-texture pt-36 pb-12 md:pt-44">
          <Shell>
            <p className="eyebrow text-gold-ink">Find a Home · Approved rental availability</p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-8">
              <h1 className="display text-[15vw] leading-[0.86] text-forest-950 md:text-[8.4vw] xl:text-[128px]">
                <SplitText text="Room to" trigger />
                <br />
                <em className="text-botanical">
                  <SplitText text="belong." trigger delay={160} />
                </em>
              </h1>
              <p className="max-w-sm pb-3 text-[15px] leading-relaxed text-ink/75">
                Only flats approved by the society office appear here. Enquiries go through the
                office — no bookings, payments or private details online.
              </p>
            </div>
          </Shell>
        </section>
        <section className="bg-ivory py-10 md:py-12">
          <Shell>
            <Rentals />
          </Shell>
        </section>
      </div>
    </div>
  );
}
