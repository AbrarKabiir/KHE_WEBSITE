import Information from "../../components/sanctuary/Information";
export const metadata = { title: "Terms of use" };
export default function Page() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <Information section="terms" />
      </div>
    </div>
  );
}
