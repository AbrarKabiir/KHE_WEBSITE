import Board from "../../components/Board";
import { Heading } from "../../components/Common";
export const metadata = { title: "Community" };
export default function Page() {
  return (
    <section className="shell subpage">
      <div className="split-page">
        <div>
          <Heading label="Life at KHE" title="Community life">
            The playing field sits between the residential buildings. It gives
            neighbours a place to meet, watch a game and grow up together.
          </Heading>
          <a className="button primary" href="#events">
            Community events
          </a>
        </div>
        <img
          className="split-img"
          src="/photos/night-pitch.jpg"
          alt="The estate playing field lit up at night"
        />
      </div>
      <div className="community-spread"><figure><img src="/photos/playground.jpg" loading="lazy" alt="The estate playground"/><figcaption>Cricket, football and afternoons with friends</figcaption></figure><figure><img src="/photos/gathering.jpg" loading="lazy" alt="A community gathering at the estate"/><figcaption>Picnics, Eid and neighbourhood gatherings</figcaption></figure></div>
      <section className="section-space" id="events">
        <div className="section-lead">
          <h2>
            Estate <em>events.</em>
          </h2>
        </div>
        <Board type="events" />
      </section>
    </section>
  );
}
