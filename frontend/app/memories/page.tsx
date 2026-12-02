import Gallery from "../../components/Gallery";
import { ManagedAlbums } from "../../components/ManagedAlbums";
import { Shell } from "../../components/sanctuary/PublicLayout";
export const metadata = { title: "Memories" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <Gallery />
        <Shell>
          <ManagedAlbums />
        </Shell>
      </div>
    </div>
  );
}
