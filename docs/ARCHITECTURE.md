# Platform architecture

The public site, resident portal and office dashboard use one Next.js App Router application. Public pages use server-rendered headings and photography. Interactive clients request current operational records from the Java application over same-origin /api URLs. Next rewrites these to KHE_API_ORIGIN. The browser holds an HttpOnly session cookie and obtains a CSRF token for each write.

| Route | Purpose | Data |
|---|---|---|
| / | Arrival photographs, estate facts, introductory map | Curated photography, fixed estate facts |
| /explore | Map, ground viewpoints, front elevation and floor selector | Traced schematic, public geometry, authorized vacancy fields |
| /community, /notices | Events and announcements | Scheduled, published records from Spring |
| /memories, /about | Estate photography and heritage | Curated local assets and confirmed 1984 founding year |
| /find-a-home | Office-approved active rentals | Public-only filtered query |
| /portal | Application, sign-in and resident services | Authenticated resident's own records |
| /admin | Staff operations through the same sign-in | Role-authorized office records |
| /information | Registration terms, privacy and accessibility | Project-specific service information |

Spring MVC controllers own validation, authorization and transactions. Parameterized SQL through Spring JdbcClient gives explicit control over publication projections, joins and row locks. Flyway creates the PostgreSQL schema. Java uses decimal arithmetic for money. The local billing sandbox has an isolated ledger. Static source documents and resident records never enter the public bundle.

The 3D explorer projects a reusable architectural mesh into SVG. The 2D view shares its map positions. Separate unit slots place both staircases correctly when the camera moves. The source map establishes relative positions and compass directions. Building elevation details are conceptual. The explorer can draw confirmed public geometry when the API is offline. Registration, publication and finance require a responding service.

The local deployment has three processes, Next.js, Spring Boot and PostgreSQL. Production identity, approved media uploads and merchant integrations require additional work described in PROGRESS.md.
