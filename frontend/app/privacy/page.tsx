import Information from "../../components/sanctuary/Information";
export const metadata = { title: "Privacy" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <Information section="privacy" />
      </div>
    </div>
  );
}
