import { ManagedAlbums } from "../../components/ManagedAlbums";
import Gallery from "../../components/Gallery";
import { Heading } from "../../components/Common";
export const metadata = { title: "Memories" };
export default function Page() {
  return (
    <section className="shell subpage">
      <Heading label="The estate albums" title="Memories of KHE.">
        Photographs from the neighbourhood, from flowering trees to evenings on
        the field.
      </Heading>
      <Gallery />
      <ManagedAlbums />
    </section>
  );
}
