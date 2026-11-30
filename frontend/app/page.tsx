import Link from "next/link";
import {
  Building2,
  DoorOpen,
  Trees,
  CalendarDays,
  Map,
  Images,
  Newspaper,
  Compass,
} from "lucide-react";
import Arrival from "../components/Arrival";
import EstatePreview from "./explore/EstatePreview";
const chapters = [
  {
    href: "/explore",
    name: "Explore the estate",
    file: "residences",
    Icon: Map,
    text: "Find the gates, walk the lanes and look inside each building.",
  },
  {
    href: "/community",
    name: "Community life",
    file: "playground",
    Icon: Trees,
    text: "Meet on the field and discover the places residents share.",
  },
  {
    href: "/memories",
    name: "The memory albums",
    file: "tree-lane",
    Icon: Images,
    text: "See the estate through photographs from the community.",
  },
];
export default function Home() {
  return (
    <>
      <Arrival />
      <div className="facts">
        <div className="shell facts-inner">
          {[
            [CalendarDays, "1984", "Established"],
            [Building2, "12", "Buildings"],
            [DoorOpen, "240", "Numbered units"],
            [Trees, "2", "Entrance gates"],
          ].map(([icon, value, label]) => {
            const Icon = icon as typeof Trees;
            return (
              <div className="fact" key={String(label)}>
                <Icon />
                <div>
                  <strong>{String(value)}</strong>
                  <span>{String(label)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <section className="shell chapters" id="around-the-estate">
        <div className="section-kicker">
          <span /> Around the estate
        </div>
        <div className="section-lead">
          <h2>
            Life inside <em>KHE.</em>
          </h2>
          <p>
            From quiet residential lanes to afternoons on the field,
            <br className="desktop-break" /> there’s more than one way to get to
            know the estate.
          </p>
        </div>
        <div className="chapter-grid">
          {chapters.map(({ href, name, Icon, file, text }) => (
            <Link href={href} className="chapter" key={name}>
              <div className="chapter-image">
                <img loading="lazy" src={"/photos/" + file + ".jpg"} alt="" />
              </div>
              <div className="chapter-title">
                <Icon />
                <h3>{name}</h3>
              </div>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="estate-feature">
        <div className="shell feature-inner">
          <div>
            <div className="section-kicker">
              <span /> The estate plan
            </div>
            <h2>
              Twelve buildings.
              <br />
              <em>One community.</em>
            </h2>
            <p>
              Locate the playground, mosque and society office. Select a
              building to see its five floors and two independent staircases.
            </p>
            <Link href="/explore" className="button primary">
              <Compass />
              Open the explorer
            </Link>
          </div>
          <EstatePreview />
        </div>
      </section>
      <section className="shell closing">
        <div>
          <div className="section-kicker">
            <span /> Society office
          </div>
          <h2>
            At your <em>service.</em>
          </h2>
          <p>
            Visit B-06, Flat 01, on the first floor, to the right of the right
            staircase.
          </p>
        </div>
        <div className="closing-links">
          <Link href="/notices">
            <Newspaper />
            Society notices
          </Link>
          <Link href="/find-a-home">
            <DoorOpen />
            Find a home
          </Link>
          <Link href="/portal">
            <Building2 />
            Resident services
          </Link>
        </div>
      </section>
    </>
  );
}
