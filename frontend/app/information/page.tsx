import { Heading } from "../../components/Common";
export const metadata = { title: "Site information" };
export default function Page() {
  return (
    <section className="shell subpage prose">
      <Heading label="Resident information" title="Using this site" />{" "}
      <h2 id="privacy">Privacy</h2>
      <p>
        The society office uses registration details to check residency and
        assign access to the correct flat. Contact details and verification
        notes are restricted to authorized staff. Public rental notices display
        only the details approved for publication. Speak to the office at B-06,
        Flat 01 about your account or a photograph.
      </p>
      <h2 id="terms">Terms of use</h2>
      <p>
        Use your own account and provide accurate residency details. Office
        verification is required before resident access is granted. Confirm a
        public rental notice with the society office before making arrangements.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        The estate explorer includes a two-dimensional plan and building and
        floor controls. Use Tab to move between controls, Enter to activate a
        link, and Escape to close a photograph. The interface respects your
        device’s reduced-motion preference.
      </p>
    </section>
  );
}
