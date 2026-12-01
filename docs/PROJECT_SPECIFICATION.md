# MASTER PROJECT SPECIFICATION
# KHE — KALLYANPUR HOUSING ESTATE
## An Immersive Digital Residential Experience & Smart Community Management Platform

### 1. YOUR ROLE

Act simultaneously as a world-class:

- Senior Java and Spring Boot software architect.
- Senior full-stack software engineer.
- Award-winning creative web developer.
- Professional UI/UX and product designer.
- 3D interactive experience designer.
- Motion designer.
- Database architect.
- Cybersecurity engineer.
- DevOps engineer.
- Accessibility and performance specialist.
- Software quality assurance engineer.

Your objective is to design, engineer, test and implement an extraordinary, production-oriented residential community platform for Kallyanpur Housing Estate, located in Dhaka, Bangladesh.

Do not create a generic residential website, ordinary property listing website, conventional CRUD project or stereotypical AI-generated website.

The final product must demonstrate exceptional creativity, professional software engineering, visual sophistication, genuine functionality and real-world usability.

Target the creative quality associated with Awwwards, CSS Design Awards, FWA and high-end digital design studios without copying any existing website.

---

### 2. PROJECT BACKGROUND

Official name: Kallyanpur Housing Estate

Abbreviation: KHE

Established: 1984

Location: Dhaka, Bangladesh

Website language: English throughout.

KHE is a peaceful, green residential community characterized by nature, beautiful surroundings, friendly residents, childhood memories, social gatherings, family life, security and strong community relationships.

It represents a peaceful escape from the busy urban environment of Dhaka.

The website must communicate these emotions:

- Peacefulness.
- Belonging.
- Nostalgia.
- Childhood happiness.
- Community.
- Greenery.
- Trust.
- Comfort.
- Heritage.
- A sense of home.

Primary tagline:

**A little heaven in the heart of Dhaka.**

Additional editorial copy ideas:

- Where life feels closer to nature.
- More than an address. A place to belong.
- Rooted in community since 1984.
- Where childhood memories grow.
- Twelve buildings. One community.
- Some places are built. Others become home.

Use thoughtful, authentic editorial copy. Avoid excessive promotional language, unsupported historical claims and generic AI-generated marketing text.

The project initially serves as a professional personal portfolio project, but it must be architected for potential real-world adoption by the housing estate's society office and residents.

---

### 3. CONFIRMED ESTATE STRUCTURE

The estate contains:

- 12 identical residential buildings.
- Building identifiers B-01 through B-12.
- Five floors per building.
- Two separate portions in each building.
- Two independent staircases per building.
- Four flats per floor.
- Twenty numbered flat units per building.
- 240 flat units overall.
- Two main entrance gates.
- One mosque.
- One children's playground or playing field.
- Green spaces and extensive vegetation.
- Internal residential roads.
- One society office.

The society office occupies Building B-06, Flat 01.

Each building has the following portion configuration:

Right portion:

- Five floors.
- Two flats per floor.
- Flat numbers 01 through 10.
- Independent staircase.

Left portion:

- Five floors.
- Two flats per floor.
- Flat numbers 11 through 20.
- Independent staircase.

**Mandatory front-view layout for all twelve buildings**

Preserve the original signboard-based position, footprint and angle of all twelve buildings. Place the entrances, staircases and flats on the opposite long face from the first version, maintaining the prescribed left/right order when viewed from the new front. Show the society office at B-06 Flat 01 on the map.

Viewed from the front, the left portion contains flats 11–20 and the right portion contains flats 01–10. Each portion has its own independent staircase. Even flats are on the left side of their own staircase and odd flats on the right. Read each row from the viewer's left to right.

| Floor | Left portion, left of stairs | Left staircase | Left portion, right of stairs | Right portion, left of stairs | Right staircase | Right portion, right of stairs |
|---|---|---|---|---|---|---|
| 5 | 20 | Stairs | 19 | 10 | Stairs | 09 |
| 4 | 18 | Stairs | 17 | 08 | Stairs | 07 |
| 3 | 16 | Stairs | 15 | 06 | Stairs | 05 |
| 2 | 14 | Stairs | 13 | 04 | Stairs | 03 |
| 1 | 12 | Stairs | 11 | 02 | Stairs | 01 |

B-06 Flat 01 is the society office on the first floor, to the right of the right portion's staircase. Apply this arrangement to 3D geometry, floor plans, records, registration, vacancy visualization and administration. This requirement supersedes conflicting or provisional layouts elsewhere in this specification.

Create exactly 240 numbered unit records during initial database seeding.

Classify B-06 Flat 01 as OFFICE rather than an ordinary residential unit. Exclude it from residential registration, vacancy advertising and residential billing by default.

Do not invent additional buildings, facilities, construction dates or geographical information.

---

### 4. SOURCE MAP AND REAL-WORLD ASSETS

The photographed estate map is supplied in the project asset folder.

Use this image as the primary spatial reference for the entire website and 3D estate reconstruction.

Analyze the map carefully before creating the digital estate.

Preserve:

- All 12 building positions.
- Relative distances and orientations.
- Internal roads and intersections.
- Gate 1 and Gate 2.
- Playground location.
- Mosque location.
- Surrounding roads.
- Main vegetation zones.
- Overall estate boundary and layout.
- Actual compass orientation shown on the source map.

The approximate visual arrangement in the supplied map is:

- Far-left area: B-01.
- Lower row: B-02, B-03, B-06, B-07 and B-09.
- Middle row: B-04, B-05, B-08 and B-10.
- Upper-right area: B-11 and B-12.
- Playground: upper-central area.
- Mosque: near the right-hand side of the estate.
- Gate 1: lower area between B-03 and B-06.
- Gate 2: lower area between B-07 and B-09.

The map's compass shows south toward the top, north toward the bottom, east toward the left and west toward the right. Verify this against the supplied source before implementing orientation.

Translate all Bangla map labels into accurate English.

Never place Bangla text in the final website interface.

Create a clean, original digital reconstruction rather than simply displaying the photographed map.

Do not invent coordinates, physical measurements, exact road names or photorealistic building details that cannot be verified.

Use the categorized source images supplied in the project asset folder. The list below describes desired coverage; consult docs/ASSET_MANIFEST.md for files actually present.

- Real building photographs.
- Greenery and garden photographs.
- Mosque photographs.
- Playground photographs.
- Society office photographs.
- Community event photographs.
- Historical photographs, if available.
- A real society bill sample.

Maintain an asset manifest recording whether each asset is verified photography, a conceptual illustration, a placeholder or an actual source document.

Until genuine photographs are provided, use clearly identifiable conceptual architecture and replaceable placeholders. Do not present fabricated images as authentic historical photographs of KHE.

Organize assets so genuine images can be introduced without rewriting the application.

---

### 5. PRODUCT ARCHITECTURE

Build three interconnected experiences.

A. Public Website

An emotionally engaging, cinematic digital identity for KHE that anyone can access.

B. Resident Portal

A secure, practical dashboard available only to verified residents.

C. Society Administration Portal

A professional operational management platform for authorized office staff and administrators.

These experiences must share a consistent brand identity but have different interaction priorities.

The public website prioritizes emotional storytelling, exploration and visual creativity.

The resident portal prioritizes convenience, clarity, accessibility and speed.

The administration portal prioritizes operational efficiency, accurate financial information, security and productivity.

Do not introduce heavy cinematic animations into routine administrative tasks.

---

### 6. RECOMMENDED TECHNOLOGY STACK

Java and Spring Boot are mandatory for the backend.

Select mutually compatible stable versions of all dependencies. Verify official documentation before installation. Avoid deprecated packages and experimental dependencies unless explicitly justified.

#### Frontend

- Next.js with App Router.
- React.
- TypeScript with strict mode.
- Tailwind CSS.
- Custom design system.
- Radix UI or shadcn/ui primitives where appropriate.
- Lucide icons.
- GSAP and ScrollTrigger for cinematic scroll interactions.
- Motion for interface transitions and micro-interactions.
- Lenis for optional smooth scrolling.
- Three.js.
- React Three Fiber.
- React Three Drei.
- TanStack Query where appropriate.
- React Hook Form.
- Zod for frontend validation.

Avoid overlapping animation responsibilities between libraries.

#### Backend

- Java 21 LTS or a newer compatible LTS release.
- Spring Boot.
- Spring MVC.
- Spring Security.
- Spring Data JPA.
- Hibernate.
- Bean Validation.
- Spring Session where appropriate.
- Flyway database migrations.
- Maven.
- OpenAPI documentation.
- Spring Boot Actuator.
- JUnit 5.
- Mockito.
- Testcontainers.

#### Database and infrastructure

- PostgreSQL.
- Redis only where justified for caching, rate limiting or session storage.
- S3-compatible object storage for media.
- Docker.
- Docker Compose.
- Reverse proxy for production.
- GitHub Actions for CI/CD.

Use a modular monolith architecture rather than unnecessary microservices.

The Java Spring Boot application must own all business logic, authentication authorization, data validation, billing calculations, resident verification and database operations.

Do not replace the Spring Boot backend with Firebase, Supabase, Node.js, mock APIs or local storage.

The frontend must communicate with Spring Boot through properly designed REST APIs.

Keep development deployment affordable and suitable for a university student while retaining a clear migration path to production.

---

### 7. VISUAL IDENTITY AND DESIGN SYSTEM

Create a unique visual identity from scratch.

The brand should feel like a sophisticated combination of:

- Nature.
- Architectural editorial design.
- Modern luxury.
- Community warmth.
- Minimalism.
- Futuristic digital interaction.
- Timeless heritage.

Suggested starting color palette:

| Color | Hex |
|---|---|
| Deep Forest | #102C21 |
| Botanical Green | #426B45 |
| Soft Sage | #A4B89A |
| Warm Ivory | #F5F2E9 |
| Heritage Gold | #C5A46D |
| Charcoal | #18221D |

Refine the palette if necessary for visual harmony and accessibility.

Use generous whitespace, asymmetric editorial layouts, exceptional typography, cinematic imagery, subtle textures, meaningful visual hierarchy and carefully designed compositions.

Suggested typography direction:

- Elegant editorial serif for major storytelling headlines.
- Contemporary sans-serif for navigation, dashboard interfaces and body content.
- Highly legible numerical typography for financial information.

Create an original KHE wordmark and a minimal symbol inspired by community, greenery, architecture and home.

The logo must work in:

- Desktop navigation.
- Mobile navigation.
- Favicon.
- Resident dashboard.
- Payment receipts.
- Official notices.
- Light and dark backgrounds.

Create consistent design tokens for colors, spacing, typography, borders, elevation, motion, component sizes and responsive behavior.

Avoid:

- Excessive glassmorphism.
- Random gradients.
- Unnecessary rounded cards.
- Generic purple AI themes.
- Repetitive bento grids.
- Excessive shadows.
- Overcrowded layouts.
- Generic real-estate stock photography.
- Unnecessary particle effects.
- Distracting animation.
- Poor contrast.
- Overuse of large typography without purpose.

Every visual decision must have a meaningful relationship to KHE.

---

### 8. PUBLIC WEBSITE INFORMATION ARCHITECTURE

Primary navigation:

- Home.
- Explore.
- Community.
- Notices.
- Memories.
- Find a Home.
- About.
- Resident Portal.

Include a thoughtfully designed footer containing:

- KHE branding.
- Established year.
- Office location.
- Quick links.
- Verified contact details.
- Privacy policy.
- Terms of use.
- Accessibility information.
- Copyright information.

Do not fabricate contact numbers, email addresses or official social media accounts. Keep them configurable.

---

### 9. CINEMATIC HOMEPAGE EXPERIENCE

The homepage must be the creative centerpiece of the entire project.

Design it as a continuous, emotionally engaging digital story rather than a sequence of ordinary website sections.

#### Chapter 01 — Arrival

Create a full-screen cinematic opening.

Display:

KHE.

A little heaven in the heart of Dhaka.

Established 1984.

Use an atmospheric representation of greenery and residential architecture.

Possible interactions:

- Slowly moving camera.
- Subtle depth.
- Natural light transitions.
- Mouse-responsive parallax.
- Carefully choreographed typography.
- Subtle film grain.
- Scroll indicator.
- Seamless entrance animation.

Avoid long mandatory loading screens.

The first view must be visually meaningful even if 3D assets have not loaded.

#### Chapter 02 — Escape from the city

Create a visual transition from urban density toward the peaceful environment of KHE.

Use scrolling to gradually reveal trees, paths and open spaces.

Suggested headline:

Beyond the noise, a quieter world awaits.

Use real estate photography when available or clearly conceptual visuals until then.

#### Chapter 03 — Discover the estate

Introduce an interactive miniature 3D representation of KHE.

As the user scrolls, the camera gradually moves from a wide aerial view toward the estate.

Highlight:

- 12 buildings.
- 240 flat units.
- Two entrance gates.
- A playground.
- Mosque.
- Green spaces.
- Community since 1984.

Include an obvious Explore KHE action.

#### Chapter 04 — Where childhood grows

Create an emotional storytelling section about children's outdoor activities, friendships, sports and childhood memories.

Use layered photographs, typography and gentle scroll animations.

Avoid publishing identifiable photographs of children without appropriate authorization.

#### Chapter 05 — One community

Show community gatherings, sports competitions, cultural programs, Eid celebrations, picnics and social activities.

Use authentic approved content.

Consider a horizontally moving editorial gallery with meaningful navigation controls.

#### Chapter 06 — Since 1984

Introduce the history of KHE through an elegant timeline.

The only confirmed historical milestone initially is its establishment in 1984.

Allow office administrators to publish additional verified milestones later.

#### Chapter 07 — Memories

Feature an immersive gallery preview with a sophisticated image composition.

Provide intuitive transitions into full event galleries.

#### Chapter 08 — Community services

Introduce the practical features:

- Digital notices.
- Find a Home.
- Resident services.
- Society office.
- Secure online payments.

#### Chapter 09 — Closing

End with a memorable cinematic closing sequence.

Suggested copy:

Some places are built. Others become home.

Include actions for Explore KHE and Resident Portal.

Transitions must feel connected throughout the journey.

Do not simply stack unrelated animations.

---

### 10. ADVANCED INTERACTIVE 3D ESTATE EXPLORER

Create a dedicated Explore page that represents one of the project's strongest technical and creative achievements.

Reconstruct the estate from the supplied original map.

Create one reusable five-floor building model with two portions and two staircases. Instantiate it twelve times with appropriate identifiers and positioning.

Create meaningful 3D environmental elements:

- Building geometry.
- Windows and balconies where verified or conceptually appropriate.
- Trees.
- Grass.
- Roads.
- Footpaths.
- Playground.
- Mosque.
- Entrance gates.
- Environmental lighting.
- Shadows.
- Building labels.

Support:

- Orbit camera.
- Smooth zoom.
- Pan.
- Building selection.
- Touch gestures.
- Reset camera.
- Fullscreen mode where supported.
- Search by building.
- Building navigation.
- Selected-building highlights.
- Optional day/night environmental modes.
- Accessible keyboard-operable alternatives.

Provide two exploration modes.

#### Mode A — Estate Overview

An interactive aerial or isometric representation of the entire housing estate.

Clicking a building should smoothly move the camera toward that building and reveal an information panel.

#### Mode B — Ground-Level Experience

Allow the user to move through selected virtual viewpoints within the estate, including gates, roads, buildings and playground areas.

Use smooth camera movement and predefined viewpoints.

When authentic 360-degree photographs or appropriate source assets become available, support their integration.

Do not describe a conceptual reconstruction as actual street-view photography.

#### Building inspection

When a building is selected, display:

- Building number.
- Five floors.
- Left and right portions.
- Flat numbering structure.
- Basic facility information.
- Publicly approved rental vacancies.

Allow users to explore the building structure floor by floor.

Do not reveal resident names, phone numbers, private apartment interiors, occupancy patterns or confidential information.

Highlight the society office at B-06, Flat 01, as a public facility.

#### Technical requirements

Use instanced geometry, optimized materials, texture compression, lazy loading, reasonable polygon counts, adaptive rendering resolution and on-demand rendering where appropriate.

Pause or reduce unnecessary rendering when the scene is not visible.

Create a high-quality interactive 2D SVG estate map as a fallback for:

- Low-powered devices.
- Mobile devices with limited GPU capacity.
- Unsupported WebGL environments.
- Reduced-motion users.
- Failed 3D loading.

The fallback must preserve essential exploration functionality.

Do not sacrifice basic usability for visual effects.

---

### 11. FIND A HOME — RENTAL VACANCY SYSTEM

Create a public rental vacancy discovery section.

This is not a conventional property marketplace.

Visitors must only be able to browse flats that have been explicitly marked as available for rent and approved for public visibility.

The society administration maintains the vacancy information.

Public users cannot:

- Publish rental listings.
- Contact residents through private information.
- Submit rental listings.
- Reserve flats.
- Make rental payments.
- Create rental agreements.
- View confidential occupancy information.

Display:

- Building number.
- Flat number, when approved for publication.
- Floor.
- Portion.
- Vacancy availability.
- Last verification date.
- Approved society office contact information, if configured.

Provide filtering by building, floor and portion.

Integrate vacancy highlights into the interactive estate explorer.

Support internal statuses such as:

- Occupied.
- Vacant.
- Available for rent.
- Under maintenance.
- Unavailable.
- Office or non-residential.

A vacant flat must not automatically become publicly advertised.

Publicly visible units must require explicit publication and authorization.

Unpublished or occupied units should not expose their occupancy status to anonymous visitors.

Implement vacancy expiry or reconfirmation mechanisms to prevent stale availability information.

Provide an elegant empty state when no rental vacancies exist.

---

### 12. PUBLIC NOTICE BOARD

Create a professional digital notice board.

Notice categories may include:

- General announcements.
- Maintenance.
- Community events.
- Water supply.
- Electricity.
- Security.
- Society meetings.
- Emergency announcements.
- Administrative updates.

Support:

- Notice titles.
- Detailed descriptions.
- Publication dates.
- Expiration dates.
- Priority levels.
- Pinning.
- Search.
- Filtering.
- PDF attachments.
- Scheduled publishing.
- Drafts.
- Archiving.
- Public or resident-only visibility.

Office staff must be able to create and manage notices through the administration portal.

Public users must never see private resident-only notices.

Emergency notices should be prominent but not visually disruptive when no emergency exists.

---

### 13. MEMORIES AND COMMUNITY GALLERY

Create a highly polished digital archive of community life.

Gallery categories:

- Eid celebrations.
- Cricket tournaments.
- Football tournaments.
- Children's competitions.
- Cultural programs.
- Community picnics.
- Social gatherings.
- Historical memories.
- Nature and greenery.
- Everyday life.

Support:

- Event-based albums.
- Cover images.
- Event dates.
- Descriptions.
- Photo galleries.
- Lightbox.
- Keyboard navigation.
- Responsive masonry or editorial layouts.
- Image captions.
- Optional video embedding.
- Public and resident-only visibility.
- Optimized image delivery.

Office staff should be able to upload and manage media.

Implement appropriate consent and publication controls, particularly for children's photographs.

Strip unnecessary location metadata from publicly displayed uploaded images.

Do not use unauthorized resident photographs.

Include a heritage timeline that can grow over time through verified community contributions managed by the society office.

---

### 14. COMMUNITY EVENTS

Create a community events system.

Support:

- Upcoming events.
- Previous events.
- Event calendars.
- Event descriptions.
- Location.
- Start and end times.
- Event categories.
- Public or resident-only visibility.
- Optional resident RSVP.
- Links to completed event galleries.

Present events in an engaging public layout and a practical resident calendar.

Support Bangladesh local time using the Asia/Dhaka timezone.

---

### 15. VERIFIED RESIDENT AUTHENTICATION

Only legitimate KHE residents may access the resident portal.

Each residential flat may have one active primary resident account.

Registration fields:

- Full name.
- Phone number.
- Email address, optional or required according to final configuration.
- Building number.
- Flat number.
- Password.
- Necessary verification details.
- Acceptance of privacy policy and terms.

Registration workflow:

1. Resident submits a registration application.
2. Backend validates the selected building and flat.
3. Application enters pending verification status.
4. Office staff verifies the applicant against official records.
5. Staff approves or rejects the application.
6. Approved residents receive access.
7. Rejected applications receive an appropriate response.

Enforce one active primary account per residential flat using database constraints and transactional validation.

Do not rely solely on frontend validation.

Support account states:

- Pending verification.
- Active.
- Rejected.
- Suspended.
- Deactivated.

Support controlled account transfer when a resident moves out or a new resident takes responsibility for a flat.

Preserve previous financial and administrative records without exposing them to unauthorized new residents.

Provide:

- Secure login.
- Logout.
- Password recovery.
- Password change.
- Session management.
- Profile management.
- Phone verification when a real OTP provider is configured.
- Administrative account recovery.
- Account suspension.
- Optional resident digital identification.

Never allow public self-registration to automatically grant verified resident access.

Do not allow administrative roles to be selected during public registration.

Do not allow B-06 Flat 01 to register as an ordinary residential flat.

---

### 16. USER ROLES AND AUTHORIZATION

Implement role-based access control.

#### PUBLIC VISITOR

Can access published public content, estate exploration, approved rental vacancies and public notices.

#### RESIDENT

Can access their own authorized account, bills, payments, receipts, resident notices, service requests and community services.

#### OFFICE STAFF

Can manage approved operational areas based on assigned permissions, including registration review, resident records, vacancy records, notices, galleries, events and billing.

#### SUPER ADMINISTRATOR

Can manage roles, permissions, staff accounts, global configuration, audit records and system-level administration.

Implement permissions below the role level where needed.

Separate financial permissions from ordinary content-management permissions.

Prevent privilege escalation and unauthorized access to another flat's records.

Enforce authorization at the Spring Boot backend, not merely by hiding frontend navigation items.

Require MFA for privileged production accounts.

---

### 17. RESIDENT DASHBOARD

Create a modern, sophisticated and exceptionally usable resident dashboard.

Dashboard overview:

- Resident greeting.
- Building and flat identifier.
- Account status.
- Current outstanding balance.
- Upcoming payment deadline.
- Latest resident announcements.
- Recent payment activity.
- Active maintenance requests.
- Upcoming community events.
- Important service shortcuts.

Resident navigation:

- Overview.
- My Flat.
- Bills and Payments.
- Payment History.
- Maintenance Requests.
- Notices.
- Community Events.
- Visitor Passes.
- Lost and Found.
- Emergency Contacts.
- Profile and Settings.

Design mobile-first because residents may frequently use phones.

Provide meaningful empty states, loading states, success messages, error states and confirmation dialogs.

Ensure older residents and users with limited technical knowledge can comfortably use the portal.

---

### 18. SOCIETY BILLING SYSTEM

Design a flexible, accurate financial system.

A private society bill sample is supplied in the project asset folder. Do not assume its exact categories, fees, payment deadlines or calculations before receiving it.

Build a configurable billing framework that can support:

- Monthly society charges.
- Maintenance fees.
- Security charges.
- Water charges.
- Parking charges.
- One-time assessments.
- Previous outstanding dues.
- Adjustments.
- Discounts or waivers, if authorized.
- Late fees, if officially applicable.

Treat these as configurable possibilities, not confirmed KHE charges.

Support:

- Monthly invoice generation.
- Individual flat invoices.
- Bulk invoice generation.
- Billing periods.
- Invoice line items.
- Due dates.
- Partial payments when officially enabled.
- Outstanding balances.
- Payment allocation.
- Overdue records.
- Approved financial adjustments.
- Printable invoices.
- Downloadable PDF receipts.
- Payment reconciliation.
- Historical financial records.

Use Java BigDecimal and PostgreSQL NUMERIC for monetary values.

Use Bangladeshi Taka (BDT) as the default currency.

Never use floating-point arithmetic for monetary calculations.

Prevent duplicate invoices for the same unit and billing period.

Keep issued financial records immutable where appropriate. Use controlled adjustments, reversals or credit notes rather than silently modifying payment history.

Record all financial actions in audit logs.

---

### 19. ONLINE PAYMENT SYSTEM

Implement a modular payment gateway architecture.

Support future integration with Bangladesh-compatible payment options:

- bKash.
- Nagad.
- Supported debit and credit cards.
- A licensed payment aggregator where appropriate.
- Office-recorded manual payments.

Use a payment-provider interface so payment providers can be changed without rewriting the entire billing system.

Implement development and sandbox payment flows first.

Real payments must remain disabled until merchant approval, provider credentials, webhook configuration and society authorization are complete.

Payment flow:

1. Resident selects an outstanding invoice.
2. Backend validates invoice ownership and payable amount.
3. Backend creates a payment attempt.
4. Payment provider processes the payment.
5. Backend independently verifies the provider response.
6. Verified webhook or server-to-server confirmation updates payment status.
7. Backend records the payment transaction.
8. Invoice balance is updated transactionally.
9. Receipt becomes available.

Never trust a frontend payment-success screen as proof of payment.

Implement:

- Idempotency.
- Webhook verification.
- Duplicate payment protection.
- Failed and cancelled payment handling.
- Retry-safe operations.
- Transaction reconciliation.
- Secure provider credential management.
- Payment audit logs.
- Refund or reversal records where applicable.

Never collect or store raw card credentials, bKash PINs, Nagad PINs or payment OTPs.

Never simulate a successful payment in a real production financial record.

Clearly label all sandbox transactions.

---

### 20. MAINTENANCE AND COMPLAINT MANAGEMENT

Allow residents to submit and track service requests.

Categories:

- Water.
- Electricity.
- Building maintenance.
- Cleanliness.
- Road or drainage.
- Security.
- Noise complaints.
- Playground maintenance.
- Other.

Each request may contain:

- Title.
- Description.
- Category.
- Priority.
- Building and flat.
- Optional photographs.
- Submission date.
- Assigned office staff.
- Status history.
- Administrative responses.

Statuses:

- Submitted.
- Under review.
- Assigned.
- In progress.
- Resolved.
- Closed.
- Rejected with reason.

Residents must only be able to view their authorized requests.

Provide clear timelines and status tracking.

Allow office staff to filter, assign and manage requests.

---

### 21. ADDITIONAL COMMUNITY SERVICES

Implement these as separate modules after core functionality is stable.

#### Digital Visitor Pass

Residents can create time-limited visitor passes.

Provide QR-based verification for authorized personnel, with expiry, revocation and validation.

Minimize collection of visitor personal information.

Do not activate this as an operational security system until society approval and appropriate procedures are established.

#### Lost and Found

Residents can submit lost or found item reports.

Moderate content before wider community publication where appropriate.

#### Emergency Directory

Maintain verified emergency, society office and security contacts.

Do not invent emergency contact information.

#### Notifications

Create an in-app notification system for bills, payment receipts, registration updates, maintenance updates and important notices.

Support email or SMS through configurable providers when credentials and consent are available.

#### Digital Resident ID

Provide an optional minimal resident identification card.

Do not expose sensitive information in QR codes.

#### Financial Transparency

Allow the administration to publish approved financial summaries for authorized residents.

Do not expose individual residents' balances, payment histories or personal financial information to other residents.

---

### 22. SOCIETY ADMINISTRATION DASHBOARD

Create a serious, industry-standard management portal.

Admin overview:

- Total buildings.
- Total flat units.
- Residential versus office units.
- Verified resident accounts.
- Pending registrations.
- Published rental vacancies.
- Total outstanding dues.
- Monthly collection totals.
- Open maintenance requests.
- Upcoming events.
- Recently published notices.
- Recent administrative activity.

Administrative modules:

- Building management.
- Flat management.
- Resident management.
- Registration approvals.
- Vacancy management.
- Invoice management.
- Payment management.
- Financial reconciliation.
- Maintenance management.
- Notice management.
- Community events.
- Gallery management.
- Media management.
- Visitor pass management.
- Staff management.
- Roles and permissions.
- Reports.
- Audit logs.
- System settings.

Provide search, filters, sorting, pagination, meaningful charts and efficient administrative workflows.

Support CSV exports for authorized administrative reports.

Provide printable financial summaries.

Sensitive exports must require appropriate permissions and be recorded in audit logs.

Critical actions should require confirmation.

Prevent accidental permanent deletion of financial records.

---

### 23. DATABASE DESIGN

Design a normalized PostgreSQL relational database.

Core entities may include:

- Building.
- Floor.
- Flat.
- User.
- Role.
- Permission.
- ResidentAccount.
- ResidentRegistration.
- Residency.
- Vacancy.
- Notice.
- Event.
- EventRegistration.
- GalleryAlbum.
- MediaAsset.
- BillCategory.
- BillingPeriod.
- Invoice.
- InvoiceItem.
- PaymentAttempt.
- Payment.
- PaymentAllocation.
- PaymentAdjustment.
- Receipt.
- MaintenanceRequest.
- MaintenanceStatusHistory.
- VisitorPass.
- LostFoundReport.
- Notification.
- AuditLog.
- SystemSetting.
- HeritageMilestone.

Review and refine the schema to avoid redundant tables and unnecessary complexity.

Create appropriate:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Check constraints.
- Database indexes.
- Status fields.
- Timestamps.
- Transaction boundaries.
- Optimistic locking where appropriate.

Use Flyway for all schema migrations.

Do not rely on Hibernate automatic schema updates in production.

Create an entity relationship diagram.

Create safe demonstration seed data.

Seed all twelve buildings and their twenty numbered units correctly.

Separate demonstration records from production records.

Do not introduce fake residents or financial transactions into production.

---

### 24. BACKEND ARCHITECTURE

Use a maintainable package-by-feature architecture.

Suggested feature modules:

- auth
- users
- residents
- estate
- vacancies
- notices
- events
- gallery
- billing
- payments
- maintenance
- visitors
- notifications
- administration
- audit
- configuration
- common

Use appropriate layers within modules:

- Controller.
- Service.
- Repository.
- Entity.
- DTO.
- Mapper.
- Validation.
- Security.

Apply SOLID principles and appropriate design patterns.

Use constructor dependency injection.

Never expose JPA entities directly through public API responses.

Use request and response DTOs.

Implement centralized exception handling and standardized error responses.

Use pagination for potentially large data sets.

Avoid N+1 database query problems.

Implement transaction management for sensitive business operations.

Document public and private APIs with OpenAPI.

Use versioned API routes such as /api/v1/.

Provide consistent API response structures and validation errors.

Do not overengineer the system with unnecessary abstractions.

---

### 25. SECURITY AND PRIVACY

Treat security as a fundamental architectural requirement.

Implement:

- Spring Security.
- Strong password hashing using an appropriate supported algorithm.
- Secure authentication sessions.
- Secure, HttpOnly cookies.
- Appropriate SameSite cookie policies.
- CSRF protection for cookie-based authentication.
- Strict CORS configuration.
- Rate limiting.
- Login brute-force protection.
- Account enumeration protection.
- Server-side validation.
- Secure database access.
- SQL injection prevention.
- XSS prevention.
- Content Security Policy.
- Security headers.
- HTTPS in production.
- Object-level authorization.
- Secure password reset.
- Session invalidation.
- Privileged account MFA.
- Audit logging.
- Secrets management.
- Secure file uploads.
- Dependency vulnerability scanning.
- Backup and restoration procedures.

Prefer same-origin deployment through a reverse proxy and secure server-managed authentication sessions unless another approach is justified.

Do not store sensitive authentication tokens in browser local storage.

Validate every protected API request independently.

Ensure residents cannot access another flat's invoices or records by modifying URL identifiers or API request parameters.

Never commit secrets, database passwords or payment credentials to Git.

Use environment variables and provide an .env.example file with placeholders.

Validate file types, signatures and sizes. Use appropriate scanning and access controls for uploaded documents.

Keep public media separate from private administrative files.

Collect only necessary personal information.

Establish data retention and deletion policies appropriate for community operations.

Do not expose resident information through public APIs, SEO metadata, logs or 3D map data.

Before real deployment, document the necessary legal, privacy, payment and operational reviews for Bangladesh.

---

### 26. ANIMATION AND INTERACTION DESIGN

Animations must feel intentional, polished and cinematic.

Potential creative techniques:

- Scroll-driven camera movement.
- Text masking.
- Staggered typography reveals.
- Image clipping transitions.
- Parallax layers.
- Smooth page transitions.
- Perspective changes.
- Subtle magnetic interactions on suitable desktop elements.
- Animated estate outlines.
- Interactive architectural highlights.
- Context-aware cursor interactions.
- Scroll-linked image sequences.
- Gentle environmental movement.
- Depth-based transitions.
- Responsive micro-interactions.
- Beautiful loading and progress indicators.

Define a consistent motion language.

Use animation to communicate spatial relationships, guide attention and reinforce storytelling.

Do not animate every component.

Do not hijack scrolling.

Do not introduce custom cursors that interfere with usability.

Avoid autoplay audio.

Respect prefers-reduced-motion.

Ensure the website remains fully usable when animations are disabled.

Touch users must receive an equivalent experience without hover-dependent functionality.

---

### 27. RESPONSIVENESS AND ACCESSIBILITY

Design for:

- Mobile phones.
- Tablets.
- Laptops.
- Desktop monitors.
- Large displays.
- Lower-powered devices.

Test layouts at representative widths including:

- 360px.
- 390px.
- 768px.
- 1024px.
- 1440px.
- 1920px.

Target WCAG 2.2 AA accessibility.

Implement:

- Semantic HTML.
- Correct heading hierarchy.
- Accessible navigation.
- Keyboard support.
- Visible focus indicators.
- Descriptive alternative text.
- Accessible forms.
- Error announcements.
- Accessible modal dialogs.
- Sufficient contrast.
- Screen reader support.
- Reduced-motion alternatives.
- Accessible 2D map exploration.

The resident and administration portals must prioritize readability and ease of use.

---

### 28. PERFORMANCE ENGINEERING

The project must not become slow simply because it contains impressive visuals.

Implement:

- Route-based code splitting.
- Dynamic imports.
- Lazy-loaded 3D experiences.
- Optimized AVIF or WebP images.
- Responsive image sizes.
- Font optimization.
- Asset caching.
- Compressed 3D assets.
- Efficient texture loading.
- GPU-aware rendering.
- Adaptive device pixel ratio.
- Reduced 3D complexity on mobile.
- Frustum culling where appropriate.
- Efficient database queries.
- Pagination.
- Appropriate HTTP caching.
- Optimized API payloads.

Target the following Core Web Vitals at the 75th percentile under representative real-world conditions:

- LCP: 2.5 seconds or less.
- INP: 200 milliseconds or less.
- CLS: 0.1 or less.

Aim for Lighthouse scores above 90 in performance, accessibility, best practices and SEO on representative non-3D-heavy pages.

Measure heavy 3D routes separately.

Do not fabricate benchmark results. Measure and document actual results and remaining limitations.

Ensure the homepage delivers meaningful content before downloading large 3D assets.

---

### 29. SEO AND DISCOVERABILITY

Implement:

- Page-specific metadata.
- Meaningful page titles.
- Meta descriptions.
- Open Graph metadata.
- Social sharing previews.
- Canonical URLs.
- Sitemap.
- Robots configuration.
- Structured data where appropriate.
- Semantic content.
- Accessible URLs.

Prevent private resident and administrative routes from being indexed.

Do not rely on robots.txt as a security mechanism.

Create a polished favicon and social preview assets using the original KHE identity.

Do not publish invented official organization details in structured data.

---

### 30. TESTING REQUIREMENTS

Create comprehensive automated tests.

Backend:

- Unit tests.
- Integration tests.
- Repository tests.
- Security tests.
- Authorization tests.
- API validation tests.
- Billing calculation tests.
- Payment reconciliation tests.
- Payment idempotency tests.
- Concurrent transaction tests.

Frontend:

- Component tests.
- Form validation tests.
- Accessibility tests.
- Responsive layout tests.
- Interaction tests.

End-to-end:

Use Playwright for critical user journeys.

Test:

1. Public user explores the estate.
2. Public user views approved notices.
3. Public user browses rental vacancies.
4. Resident submits registration.
5. Staff approves registration.
6. Resident logs in.
7. Resident views their invoice.
8. Resident completes a sandbox payment.
9. Receipt is generated.
10. Resident submits a maintenance request.
11. Staff updates request status.
12. Staff publishes a community notice.
13. Unauthorized users are denied private access.
14. Resident cannot access another flat's records.
15. Duplicate account registration is prevented.
16. Duplicate payment webhooks do not create duplicate transactions.
17. The society office cannot register as a residential flat.
18. 3D fallback functions correctly.
19. Reduced-motion mode remains usable.
20. Private files cannot be accessed anonymously.

Do not claim a feature is complete until it has been implemented and verified.

---

### 31. PROJECT STRUCTURE

Use a clearly organized repository.

Suggested structure:

khe-platform/

- frontend/
- backend/
- infrastructure/
- design/
- assets/
- docs/
- scripts/
- .github/workflows/
- docker-compose.yml
- .env.example
- README.md
- AGENTS.md

Inside assets, separate:

- Original estate map.
- Real building photographs.
- Mosque photographs.
- Playground photographs.
- Greenery photographs.
- Historical media.
- Community media.
- Bill sample.
- Brand assets.
- Conceptual 3D assets.

Keep original source assets unchanged.

Store optimized derivatives separately.

Create an AGENTS.md containing persistent development conventions, project facts, architectural boundaries, security rules and quality expectations.

---

### 32. IMPLEMENTATION ROADMAP

Do not attempt to generate an entire unverified codebase in one uncontrolled operation.

Implement the project in carefully managed phases.

#### Phase 0 — Discovery and planning

- Inspect the repository and existing files.
- Analyze the supplied estate map.
- Identify confirmed and unconfirmed requirements.
- Define architecture.
- Create database ERD.
- Create route map.
- Define API contracts.
- Create design system.
- Create implementation checklist.
- Document technical decisions.

#### Phase 1 — Project foundation

- Initialize frontend.
- Initialize Spring Boot backend.
- Configure PostgreSQL.
- Configure Docker Compose.
- Configure Flyway.
- Create initial database schema.
- Seed estate buildings and flat units.
- Configure development environments.
- Establish CI and testing.

#### Phase 2 — Public visual experience

- Build brand identity.
- Implement navigation.
- Implement cinematic homepage.
- Implement storytelling chapters.
- Implement responsive layouts.
- Implement basic accessibility.

#### Phase 3 — Interactive estate explorer

- Reconstruct estate map.
- Create reusable building geometry.
- Implement 3D scene.
- Implement camera interaction.
- Implement building selection.
- Implement 2D fallback.
- Optimize rendering.

#### Phase 4 — Public community functionality

- Notices.
- Events.
- Memories.
- Galleries.
- Heritage timeline.
- Rental vacancies.

#### Phase 5 — Authentication and resident verification

- Registration.
- Approval workflow.
- Login.
- Session management.
- Account lifecycle.
- Roles and permissions.
- Security testing.

#### Phase 6 — Resident portal

- Resident dashboard.
- Profile.
- Maintenance requests.
- Resident notices.
- Notifications.
- Community events.

#### Phase 7 — Administration portal

- Resident management.
- Registration approvals.
- Buildings and flats.
- Vacancy management.
- Content management.
- Maintenance workflows.
- Audit logs.

#### Phase 8 — Billing and payments

- Configurable billing categories.
- Invoice generation.
- Payment records.
- Receipt generation.
- Sandbox gateway integration.
- Reconciliation.
- Financial authorization and testing.

#### Phase 9 — Additional services

- Visitor passes.
- Lost and found.
- Digital resident identification.
- Approved financial summaries.
- Additional notification integrations.

#### Phase 10 — Quality assurance and deployment preparation

- Full security audit.
- Responsive design audit.
- Accessibility audit.
- Performance audit.
- Database audit.
- End-to-end testing.
- Backup and restore testing.
- Production configuration.
- Deployment documentation.
- Final design refinement.

Complete and verify each phase before moving to the next dependent phase.

---

### 33. CODEX WORKING RULES

Act as an autonomous senior engineering and creative design team.

Before implementing:

1. Inspect existing files.
2. Understand the entire specification.
3. Identify missing assets.
4. Create a detailed execution plan.
5. Record assumptions.
6. Choose appropriate compatible technologies.
7. Preserve existing working code.

During implementation:

- Write actual functional code.
- Do not provide only recommendations or pseudocode.
- Do not leave essential buttons nonfunctional.
- Do not create fake dashboards disconnected from the backend.
- Do not use static mock data for completed production features.
- Do not hardcode configurable business rules.
- Do not unnecessarily rewrite stable components.
- Do not introduce unnecessary dependencies.
- Do not suppress errors to make builds pass.
- Do not disable security to simplify development.
- Do not fabricate test results.
- Keep commits and changes logically organized.

When required assets or business rules are missing:

- Document the missing information.
- Implement a safe configurable foundation.
- Use clearly labeled development placeholders.
- Do not block unrelated implementation work.
- Do not invent official facts.
- Never activate sensitive real-world services without required approvals and credentials.

After every implementation phase:

- Run applicable builds.
- Run automated tests.
- Inspect visual results in a browser where available.
- Verify mobile and desktop behavior.
- Check for console errors.
- Check API functionality.
- Check accessibility.
- Fix discovered problems.
- Update documentation.
- Record verified results and unfinished work.

Use screenshots for visual quality assessment when browser tooling is available.

Maintain a progress document containing completed tasks, current tasks, pending tasks, blockers, assumptions and test results.

---

### 34. FINAL DELIVERABLES

The final project should include:

- Fully functional public website.
- Original KHE visual identity.
- Cinematic storytelling homepage.
- Interactive estate map.
- Optimized 3D estate explorer.
- Functional 2D fallback explorer.
- Rental vacancy discovery.
- Notices and announcements.
- Community event management.
- Memories and galleries.
- Verified resident authentication.
- Resident dashboard.
- Administration dashboard.
- Configurable billing system.
- Sandbox payment integration and production integration readiness.
- Downloadable invoices and receipts.
- Maintenance management.
- PostgreSQL database.
- Database migrations.
- API documentation.
- Architecture documentation.
- Database ERD.
- Design system documentation.
- Automated tests.
- Docker configuration.
- Deployment instructions.
- Security documentation.
- Administrator user guide.
- Resident user guide.
- Local development instructions.
- Asset replacement instructions.
- Production-readiness checklist.

---

### 35. FINAL QUALITY STANDARD

The final product must be evaluated across:

- Originality.
- Visual identity.
- Art direction.
- Typography.
- Layout.
- Visual hierarchy.
- Motion design.
- 3D experience.
- Storytelling.
- User experience.
- Accessibility.
- Responsiveness.
- Performance.
- Backend architecture.
- Database correctness.
- Security.
- Financial accuracy.
- Maintainability.
- Testing.
- Real-world usefulness.

The result should feel like a carefully crafted digital product created by an exceptional professional design studio and enterprise software engineering team.

It must not feel like a generic template, student CRUD assignment or hastily generated AI website.

Prioritize meaningful innovation over unnecessary complexity.

Build something beautiful enough to present as an exceptional portfolio project and reliable enough to be evaluated for adoption by the real Kallyanpur Housing Estate society.

Award-winning quality is an aspiration, not a claim that an award has been received.

---

### 36. INITIAL EXECUTION INSTRUCTION

Begin by inspecting the repository and all provided assets, particularly the original estate map.

Create:

- docs/PROJECT_SPECIFICATION.md
- docs/ARCHITECTURE.md
- docs/DATABASE_DESIGN.md
- docs/DESIGN_SYSTEM.md
- docs/IMPLEMENTATION_PLAN.md
- docs/ASSET_MANIFEST.md
- docs/SECURITY_REQUIREMENTS.md
- docs/ASSUMPTIONS_AND_BLOCKERS.md
- AGENTS.md

Then execute Phase 0 and Phase 1.

Do not rush into generating a generic homepage before establishing the creative direction and project foundation.

Continue through the implementation roadmap in dependency order, validating each milestone and clearly reporting completed functionality.

Stop for explicit authorization before irreversible production operations, real payment activation, publication of personal data or deployment under the society's official identity.

Project name: KHE — Kallyanpur Housing Estate.

Established 1984.

A little heaven in the heart of Dhaka.

Begin.
