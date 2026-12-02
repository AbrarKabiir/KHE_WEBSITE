import EstatePlan from "../components/sanctuary/EstatePlan";
import { Button } from "../components/sanctuary/PublicLayout";
export default function NotFound() {
  return (
    <div className="sanctuary">
      <section
        data-nav="dark"
        className="relative flex min-h-[100svh] items-center overflow-hidden bg-forest-950 text-ivory"
      >
        <div className="blueprint-grid absolute inset-0" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 opacity-30">
          <EstatePlan theme="blueprint" showLabels={false} showCompass={false} />
        </div>
        <div className="relative mx-auto w-full max-w-[1560px] px-5 py-40 md:px-10">
          <p className="eyebrow text-gold">Error 404 · Path not found</p>
          <h1 className="display mt-6 text-[18vw] leading-[0.82] md:text-[12vw]">
            Lost between <em className="text-gold-soft">buildings?</em>
          </h1>
          <p className="mt-8 max-w-md text-[17px] leading-relaxed text-ivory/70">
            This page could not be found. Return to the homepage or find your way around the estate.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/" variant="light" size="lg" arrow>
              Back to the field
            </Button>
            <Button href="/#ch-03" variant="outline-light" size="lg">
              Open the Living Map
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
