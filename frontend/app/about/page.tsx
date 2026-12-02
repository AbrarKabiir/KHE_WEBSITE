import { About } from "../../components/sanctuary/EstateStories";
export const metadata = { title: "About" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <About />
      </div>
    </div>
  );
}
