import { Shell } from "../../components/sanctuary/PublicLayout";
import { SplitText } from "../../components/sanctuary/motion";
import Board from "../../components/Board";
export const metadata = { title: "Notices" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <section data-nav="light" className="paper-texture pt-36 pb-14 md:pt-44">
          <Shell>
            <p className="eyebrow text-gold-ink">Digital notice board</p>
            <div className="flex flex-wrap items-end justify-between gap-8">
              <h1 className="display mt-4 text-[16vw] md:text-[9vw] xl:text-[140px]">
                <SplitText text="Notices" trigger />
              </h1>
              <p>Published by the society office · B-06, Flat 01</p>
            </div>
          </Shell>
        </section>
        <section className="paper-texture pb-16 md:pb-24">
          <Shell>
            <Board type="notices" />
          </Shell>
        </section>
      </div>
    </div>
  );
}
