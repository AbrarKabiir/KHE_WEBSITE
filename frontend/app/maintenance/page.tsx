import { PageHero, Button } from "../../components/sanctuary/PublicLayout";
export const metadata = { title: "Website maintenance", robots: { index: false } };
export default function Maintenance() {
  return (
    <div className="sanctuary">
      <div className="public-story">
        <PageHero
          eyebrow="Website maintenance"
          title="When the estate"
          italic="is resting."
          img="/photos/evening-lights.jpg"
          alt="Evening lights among the estate trees"
          crumbs={[{ label: "Home", to: "/" }, { label: "Website maintenance" }]}
          lead="During scheduled website work, urgent matters can be raised in person at the society office, B-06, Flat 01."
        >
          <Button href="/" variant="light" size="lg">
            Return to the website
          </Button>
        </PageHero>
      </div>
    </div>
  );
}
