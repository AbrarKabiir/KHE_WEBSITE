# KHE implementation progress

## Phase 3 public website, 3 December 2026

Chapters 02 through 09 now follow the Figma export alongside Arrival. Chapter navigation, the photographic gateway, the five-stage CSS/SVG Living Map, the timeline, the horizontal gallery and the public services preview run in the existing Next application. The miniature follows the traced estate footprints and rotations. Spring supplies notices, events, vacancies, verified heritage and published society photographs to the public pages.

The production build and TypeScript check passed. All 35 Playwright regressions passed, covering keyboard and reduced-motion use, all 12 building footprints, 60 floors, 240 numbered units, the B-06/01 office and withheld vacancy details. All 26 Maven tests passed with zero skips, including the live resident and office workflow, authentication, billing, publication controls and an encrypted backup restore using disposable PostgreSQL. The five public API collections returned HTTP 200 and the published notice PDF returned application/pdf. The development-only hero returned 404 in production. Production file traces contain no private reference or archive paths.

The private comparison folder `.local/public-review/` contains 44 Figma and 44 implementation captures, with desktop (1440 by 900) and phone (390 by 844) comparison sheets. Captures of 11 primary routes had no page errors, broken images or horizontal overflow. Thirty-three more checks covered those routes at 320, 768 and 1024 pixels. The services preview initially overflowed its column at 1024 pixels. Its width now adapts and a browser regression covers that breakpoint. Automated WCAG A/AA scans and eight additional detail and system page audits found no violations in the tested states.

Headless Chromium recorded 120 frame intervals per device and chapter for the gateway, miniature and gallery. All six medians were 16.7 ms. The desktop miniature had a 33.4 ms 95th percentile after grouping the SVG tree layers. The other five samples were at or below 16.8 ms. Physical-device GPU timing and screen-reader review remain open.

Production uses existing photographic derivatives and published albums. The original Arrival photograph remains local-development-only. Approved estate photographs stand in for unapproved portraits and archive images, and the city backdrop uses CSS. Additional original photography and private comparison captures require publication approval. The office handles public enquiries in person. The independent WebGL explorer remains Phase 4.

Commit `4cf5940` contains the public implementation and reference material. The private `.local/checkpoints/phase3-public/undo-public.patch` passed `git apply --check` and restores the Phase 2 frontend and asset manifest from `c0653d4` while preserving the imported reference files. The verification checkpoint is local.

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


## Cinematic redesign, restored building angles and local demo, 1 December 2026

The front correction in this milestone supersedes the earlier playground-centre orientation. The twelve building footprints, angles, roads and landmarks follow the first map. Both staircase entrances and the flats face the opposite side of each original building. The regression checks cover all 240 flats and 60 floors, including the first-floor society office at B-06 Flat 01, to the right of the right staircase.

The homepage pairs the uploaded KHE logo and supplied photography with a scroll transition into the architectural model. Visitors can also switch between photograph and model with the keyboard or with reduced motion enabled. The gallery, listings, notices and resident and office workspaces use the updated design. Rental cards show the floor and portion and link to the corresponding map view.

The [local preview](http://127.0.0.1:3212) runs with a disposable PostgreSQL database. The [portal](http://127.0.0.1:3212/portal) offers resident and office demo access. Three published sample rentals include one with its flat number withheld. Sample events, a notice with a downloadable PDF, gallery content, applications, maintenance requests, invoices and receipts exercise the normal application workflows. Payments use the society's requested simulator. README.md documents how to restart the preview.

All 25 Chromium regression and automated accessibility checks passed on the compiled frontend. The responsive review covered eleven routes and all nine resident and ten office sections at 360, 390, 768, 1024, 1440 and 1920 pixels. It found no horizontal overflow, broken loaded images or unexpected browser errors in those checks. A fresh preview database served the sample notice PDF and all three expected public vacancies.

The final Maven verification passed all 26 tests with zero skips, including the encrypted database restore and the signed-in registration, approval, rental, maintenance and simulated payment walkthrough against the compiled website.

Public launch still requires society approval for media, operating policies, official contacts and hosting. Manual assistive-technology testing and production-device performance measurements remain open.

## Figma integration assessment, 2 December 2026

The pre-integration source checkpoint is under `.local/checkpoints/pre-figma-2026-12-02-fe34dfb/`. Git verified the complete history of `main` in `main.bundle`. The companion `working-files.zip` passed archive integrity and byte-for-byte checks for 218 files, including the preceding progress edits, the untracked Figma export and the private asset collection and archive. This is a local source recovery point. A live PostgreSQL backup is outside its scope.

Source inspection identified nine reusable homepage chapters, a CSS/SVG miniature and a separate Three.js explorer. The export's hash routing, Vite asset paths, remote font import, sample vacancies, sign-in and simulated payment actions need adaptation. The existing Next routes, Spring session and CSRF client, publication filters, sandbox ledger and traced map provide the integration boundaries.

Thumbnail comparisons matched all eleven current public photographs to Figma images. The Figma hero `bld-01.jpg` matches the source-only building photograph beginning `115877434_` in the asset manifest. Its public derivative and any additional identifiable community or child photos need publication review. The conceptual city photograph and unverified timeline entries also need editorial review.

Recommended order after implementation approval:

1. Capture private reference frames and motion at desktop and mobile sizes. Map assets, routes and operational fields once.
2. Port scoped design tokens, self-hosted type, public navigation and the Arrival chapter. Compare crops, line breaks, responsive layout and motion before expanding the design.
3. Port the remaining story chapters and public page layouts. Bind publications, galleries, heritage and vacancies to existing data. Drive the homepage miniature from the current traced map.
4. Adapt the optional WebGL explorer to the same geometry and selection model. Check all twelve buildings, sixty floors and 240 units, B-06/01 office exclusions, withheld vacancy details and the 2D fallback.
5. Reskin resident and office workflows incrementally around their existing handlers. Verify permissions, MFA, recovery, billing and downloads against disposable data. Run the full frontend and backend regression suites before release.

This assessment used source, archive and image comparisons. The preceding milestone contains the latest recorded application test results. Fresh browser comparisons, integration builds, accessibility checks and production-device measurements remain pending.
