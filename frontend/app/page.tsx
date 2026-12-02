import Link from "next/link";
import { Building2, Compass, DoorOpen, Newspaper } from "lucide-react";
import ChapterRail from "../components/sanctuary/ChapterRail";
import Arrival from "../components/Arrival";
import LivingMap from "../components/LivingMap";

export default function Home() {
  return <>
    <ChapterRail />
    <Arrival />
    <section className="shell lane-story" id="around-the-estate" data-chapter="02">
      <div className="story-copy">
        <p className="eyebrow">Inside the gates</p>
        <h2>Beyond the city,<br/><em>under the trees.</em></h2>
        <p>Step off the streets of Kallyanpur and into a lane shaded by trees. Follow it between the buildings and the neighbourhood opens onto a playing field.</p>
        <Link href="/community" className="journal-link">Discover community life</Link>
      </div>
      <figure className="lane-portrait"><img src="/photos/tree-lane.jpg" loading="lazy" alt="A leafy lane between the estate buildings" /><figcaption>Kallyanpur, Dhaka</figcaption></figure>
    </section>
    <section className="model-story" data-chapter="03" id="ch-03">
      <div className="shell">
        <div className="story-heading"><div><p className="eyebrow">The estate plan</p><h2>A world <em>of its own.</em></h2></div><p>Two gates, twelve buildings and a field in the middle. Select a building to explore its floors, or follow the marker to the society office.</p></div>
        <LivingMap />
        <Link className="journal-link" href="/explore"><Compass size={18}/> Open the full explorer</Link>
      </div>
    </section>
    <section className="field-story" data-chapter="04" id="ch-04">
      <img loading="lazy" src="/photos/night-pitch.jpg" alt="The estate playing field under the evening lights"/>
      <div className="shell"><p className="eyebrow">Life on the field</p><h2>Where childhood<br/><em>grows.</em></h2><Link href="/community#events" className="journal-link">Community events</Link></div>
    </section>
    <section className="shell buildings-story" data-chapter="05" id="ch-05"><img loading="lazy" src="/photos/residences.jpg" alt="Residential buildings seen through the greenery"/>
      <div className="story-copy"><p className="eyebrow">Estate architecture</p><h2>Twelve buildings.<br/><em>One community.</em></h2><p>Each building has five floors and two independent staircases. Of the estate’s 240 numbered units, one houses the society office.</p><Link className="journal-link" href="/find-a-home">Find a home here</Link></div>
    </section>
    <section className="heritage-story" data-chapter="06" id="ch-06"><div className="shell heritage-inner"><div className="heritage-year">1984</div><div className="story-copy"><p className="eyebrow">Established in Dhaka</p><h2>Rooted <em>in time.</em></h2><p>The estate’s story begins in 1984. The heritage collection brings together memories residents share with the society.</p><Link href="/about" className="journal-link">Visit the heritage timeline</Link></div></div></section>
    <section className="shell album-story" data-chapter="07" id="ch-07">
      <div className="story-heading"><div><p className="eyebrow">The photographic archive</p><h2>Moments <em>that stay.</em></h2></div><Link href="/memories" className="journal-link">Visit the exhibition</Link></div>
      <div className="photo-pair"><figure><img loading="lazy" src="/photos/courtyard.jpg" alt="The estate courtyard"/><figcaption>In the courtyard</figcaption></figure><figure><img loading="lazy" src="/photos/blossoms.jpg" alt="Flowers growing inside the estate"/><figcaption>In bloom</figcaption></figure></div>
    </section>
    <section className="shell closing service-story" data-chapter="08" id="ch-08"><div><p className="eyebrow">The society office</p><h2>A community <em>connected.</em></h2><p>Visit B-06, Flat 01, on the first floor. The office is to the right of the right portion’s staircase.</p></div><div className="closing-links"><Link href="/notices"><Newspaper/>Society notices</Link><Link href="/find-a-home"><DoorOpen/>Find a home</Link><Link href="/portal"><Building2/>Resident services</Link></div></section>
    <section className="home-coda" data-chapter="09" id="ch-09"><img loading="lazy" src="/photos/evening-lights.jpg" alt="Evening lights at the estate"/><div className="shell"><h2>Some places are built.<br/><em>Others become home.</em></h2><div className="hero-actions"><Link className="button light" href="/explore">Explore the estate</Link><Link className="button ghost" href="/portal">Resident portal</Link></div></div></section>
  </>;
}
