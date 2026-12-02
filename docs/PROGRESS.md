# KHE implementation progress

## Figma visual baseline and Arrival, 2 December 2026

The private baseline in `.local/arrival-review/reference/` contains 25 screenshots from the locked export at 1440 by 900 and 390 by 844. The capture used the same Latin font families served locally for a repeatable comparison. Desktop and phone captures include the nine chapters, intro, scrolled Arrival and footer. The phone set includes the open menu. Reference and implementation comparisons are in `.local/arrival-review/` outside the public build.

The public shell reuses the export's wordmark, navigation, footer, intro and chapter rail. Public links use the existing Next routes and information pages. The Arrival retains the original image grade, crop, foreground mask, split type, camera motion and scroll behavior. Original content and service integrations continue after the first chapter. The portal and office retain their own existing chrome. Day-to-day workflows continue to use Spring Boot.

The final production build passed TypeScript and generated all fifteen static pages. All 26 public, explorer, service and accessibility browser checks passed. A separate live browser walkthrough against the compiled frontend passed on a disposable Spring Boot and PostgreSQL instance with zero skips. It exercised office verification, rental publication, maintenance and sandbox receipts. Additional browser checks covered six widths from 360 to 1920 pixels, a mobile menu accessibility audit, reduced motion and the public page curtain.

The development hero response matches the Figma JPEG byte for byte. The production route returns HTTP 404, the page uses the existing residences derivative, and production server traces exclude the private file. Public deployment of the original hero still requires society approval. Later chapter redesigns, the WebGL explorer and portal redesign are pending. Device testing with a screen reader remains open.

## Estate explorer

The estate explorer uses all twelve building positions, internal and surrounding roads, both gates, the mosque, the field and vegetation zones traced from the photographed signboard. The model renders from shared building geometry. The plan and ground views use the same source coordinates. Keyboard controls, a mobile plan view and a fixed architectural floor plan remain available when the rental service is offline.

The homepage model links individual buildings to the explorer. A visitor can select a building or its front window, inspect any of the five floors, identify the society office and see approved public rental information. Withheld flat numbers produce a floor-and-portion listing only.

### Verified on 28 November 2026

- Five Chromium explorer tests passed. They checked 240 window positions in the three-dimensional model, all 60 independent floor plans, the office location, privacy for withheld rental units, camera and keyboard navigation, mobile sizing and offline behavior. Browser tests use controlled API responses.
- A separate request through the running frontend proxy returned 240 records from Spring Boot. B-06 Flat 01 was the single office, on floor 1 to the right of the right staircase.
- The frontend TypeScript check passed. Desktop screenshots were inspected for both the estate overview and the ground viewpoint.

The signboard establishes the relative map layout. Facade materials, window sizes and individual trees are schematic. A measured architectural survey or approved facade drawings would allow the society to refine those details before adoption.

## Managed gallery and public photography

The curated estate gallery contains eleven locally optimized photographs from the supplied collection. Office staff can create additional private albums and upload JPEG or PNG photographs with descriptive captions. The backend decodes and re-encodes each upload as a JPEG, discards source metadata and stores the derivative in PostgreSQL. The image, consent and publication settings are independent of the curated files in the asset manifest.

The 29 November 2026 PostgreSQL integration run passed both tests in GalleryIntegrationTest. Coverage includes public access to approved photographs, authenticated staff preview, blocked resident administration, withdrawal of consent, private albums, missing CSRF, oversized and invalid uploads, removal of appended input data, downloadable image format and audit entries.

The original gallery browser pass verified the three public Playwright tests on 28 November 2026. Chromium showed all eleven public images, desktop and mobile layouts, album filters, keyboard navigation, Escape and restored focus. The mobile hero scrim and row alignment were adjusted following screenshot review. Production adoption requires the office to confirm ownership and retain consent records for each upload.

## Current implementation milestone

The local application includes the supplied estate photographs, homepage, 2D and projected 3D explorer, public notices/events, rental filtering, pending resident applications, office approvals, session login, password changes, account suspension/deactivation, maintenance responses, office gallery publication, dashboard counts and audited sandbox finance. Monthly charges are configurable, batch issue skips existing invoices, and residents can download invoices and receipts. Community services add moderated lost and found, verified contact records, in-app notifications and local visitor-pass demonstrations.

The authoritative front-view correction is implemented in generated PostgreSQL fields, map and facade slots, floor plans, registration choices, office unit management and rental publication. B-06/01 is the single office among exactly 240 units. Originals remain in the private asssets folder. The public gallery uses 11 optimized derivatives with provenance.

## Remaining master-specification work

The full master roadmap continues beyond this local milestone. The following engineering work remains open and is distinct from society approval requirements.

- Production recovery and authenticator enrollment procedures, secret distribution and society review of staff access assignments.
- Production billing policy, partial payment allocation, adjustments, manual payment controls, refunds and reconciliation with a licensed gateway.
- Production object storage and broader pagination and reporting.
- A production deployment and backup restore rehearsal on the selected host, full accessibility and performance evaluation, and security review.

The project owner confirmed that the society has selected no payment provider and has no merchant sandbox account. Payments use the local simulator. A later provider integration requires separate selection, credentials and authenticated callbacks. Official fees, contact information, deployment identity, public-media consent and visitor checkpoint procedures require society confirmation. The society bill sample supplied the document structure and example categories, without establishing current rates.

Docker Compose is supplied for persistent local use. Docker was unavailable on the execution host, so container startup remains unverified. Local verification uses real temporary PostgreSQL instances. Detailed test outcomes for the final integrated files are recorded below as each check completes.

## Integrated verification on 29 November 2026

The production Next.js build succeeded. Maven verified and packaged the application with 16 tests passing, zero failures and zero skips, including all four community services cases, three finance cases, gallery publication controls and the full browser walkthrough. That walkthrough registered a disposable resident, approved the account, published a rental, submitted and resolved a maintenance request, settled a sandbox invoice, downloaded its PDF and verified session revocation after deactivation.

Five explorer and four public-site Chromium cases passed against the production build. The Services browser case passed separately after its selector was updated to use the accessible combobox role. A direct request through the preview returned 240 units, with the only office at B-06/01 on floor 1, right portion, right of its staircase. The local preview runs at http://127.0.0.1:3207 and uses a disposable PostgreSQL database. See README.md to restart it.

The earlier 75 percent estimate described the project before the following work.

## Community and resident workflows on 29 November 2026

- Office staff can pin notices, set their priority, attach or replace a PDF, and withdraw it. Publication dates, expiry and audience apply to PDF downloads. Emergency notices appear first.
- Residents can browse a Dhaka-time monthly calendar and RSVP until an event starts. The office sees attendance counts. Completed events link to albums that currently contain approved public photographs.
- Residents can submit heritage memories with private source notes. The office can edit, verify, publish and withdraw entries on the About timeline.
- Maintenance requests support priorities, assignment to active staff, office filtering and private photographs. A failed image upload rolls back the request. Each resident can access photographs belonging to their own requests.
- The local account recovery workflow lets a super administrator issue a one-time code after verifying an active resident's identity. It expires after 15 minutes. Replacement codes, account status changes and password changes invalidate outstanding codes. A successful reset revokes existing sessions. The society must approve identity checks and handover procedures before adoption.
- Residents can display an optional signed-in ID card with their name, building and flat. Finance administrators can save, publish and withdraw estate-wide monthly income and expense totals. Residents see the approved totals. These records are entered separately from the sandbox payment ledger.
- Super administrators can provision pending staff, issue identity-verified activation codes, assign five office permission groups and suspend accounts. New staff accounts receive the groups selected at creation. Existing staff retain their previous operational access through migration V15. Updating permissions invalidates existing sessions. Finance, recovery-code issuance, staff administration and the audit log require super-administrator access.

The production frontend build passed. Maven packaged the application with 23 tests passing and no skips. The live Chromium walkthrough exercised a photo upload, office assignment, a two-day Dhaka calendar event, RSVP and cancellation, heritage publication, an approved monthly financial summary, the resident ID card, a one-time recovery code and revocation of the old session. Separate PostgreSQL tests verified scoped staff access, public and private PDFs, withdrawn galleries, duplicate RSVPs, draft summaries, rejected image uploads and private source notes. Ten additional Chromium checks passed for the public website, explorer and resident services, including all 240 flat positions.

The updated disposable preview runs at http://127.0.0.1:3210 with its API on port 18081. A request through the frontend returned all 240 units and confirmed B-06/01 on floor 1, in the right portion, to the right of its staircase. The earlier preview uses separate ports and a separate temporary database. The restart instructions in README.md also work with the updated port pair.

## Privileged sign-in and recovery verification on 30 November 2026

Privileged accounts outside local development must supply a password and a time-based authenticator code. The API reads individual secrets from an operator-controlled directory. PostgreSQL rejects reused time steps and limits verification attempts per account. Tests checked the published SHA-1 algorithm vector, missing secrets, both office roles, replay and retry limits. The live browser test signed in with a temporary staff authenticator. The local preview keeps its development sign-in setting.

An encrypted backup drill restored a cleanly stopped PostgreSQL 17 cluster into a separate directory. The restored database passed Flyway checksum validation and retained the synthetic invoice and audit entry, all 240 numbered units and the B-06/01 office. The drill used a disposable key and synthetic records. Production key custody, off-host storage and deployment-specific recovery times remain open.

All ten public, explorer and services Chromium cases passed on the compiled preview. The exhaustive floor-plan check uses reduced motion to inspect every floor independently of camera animation. Separate browser cases exercise the three-dimensional windows and camera controls.

The combined Maven release check passed all 26 tests with zero skips, including the encrypted restore and the authenticated browser walkthrough. After correcting accessible names on the home link, gallery buttons and individual flats, 21 Chromium checks passed together on the compiled site. Eleven used axe-core to check ten routes and the mobile registration and recovery forms for automatically detectable WCAG A and AA issues through version 2.2. The floor-plan buttons expose their staircase side as an accessible description. Manual assistive-technology testing and production performance measurement remain open.

## Cinematic arrival and playground-facing façades on 1 December 2026

The homepage opens with a sky-to-field camera move through the original estate photograph. Scrolling changes the image depth, and fine mouse movement shifts the framing. Visitors can select photographs. Public sections have entrance animation and a reading-progress line on supported browsers. Reduced-motion preferences disable the camera, parallax, animated transitions and smooth scrolling.

The homepage and explorer share the corrected map. Each building retains its traced centre and dimensions and faces the centre of the playground. Both maps label the society office. Selecting the pin opens B-06 Flat 01 on the first floor, right of the right staircase. The ground-view camera frames the selected façade from the playground side.

The production frontend build and all 24 map, public-site, services and accessibility checks passed. Coverage includes the field-facing position of every one of the 240 apartment windows, all 60 floor plans, mouse-wheel motion, reduced motion and office navigation from both maps. Desktop and phone screenshots were reviewed. The local preview runs at http://127.0.0.1:3210.
