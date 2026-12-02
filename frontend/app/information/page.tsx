import Information from "../../components/sanctuary/Information";
export const metadata = { title: "Site information" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <Information />
      </div>
    </div>
  );
}
