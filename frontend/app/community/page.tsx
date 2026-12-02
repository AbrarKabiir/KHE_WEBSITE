import { Community } from "../../components/sanctuary/EstateStories";
export const metadata = { title: "Community" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <Community />
      </div>
    </div>
  );
}
