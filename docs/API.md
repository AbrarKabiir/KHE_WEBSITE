# KHE API

The frontend calls Spring through the same-origin `/api` proxy. Database-derived fields use English enum names. Send dates as ISO calendar dates and event timestamps as ISO instants with an offset. The server evaluates vacancy expiry in Asia/Dhaka.

The running application generates an OpenAPI document at `/v3/api-docs` and `/v3/api-docs.yaml` on the API origin. A super administrator can access both endpoints. Runtime schemas document controller request bodies. The session flow and the SQL-projected response fields are described below.

## Sign-in and session

1. Fetch `GET /api/csrf` using the browser's session cookies. Its JSON object contains `headerName` and `token`.
2. For every write, send the token in the header named by `headerName`. Use the same cookie jar. Login uses a URL-encoded form and gallery uploads use a multipart form. Other documented writes accept JSON.
3. Submit `POST /api/login` with `application/x-www-form-urlencoded` fields `username` (Bangladeshi mobile number) and `password`. Success returns 204. Invalid credentials and inactive accounts return 401.
4. Fetch a fresh token after authentication. Use `GET /api/me` for the account's name, phone, email, role, status and flat location. Staff location fields are null.
5. Submit `POST /api/logout` with a valid token to invalidate the session. Sign-out returns 204. The web session expires after 30 minutes of inactivity.

`POST /api/me/password` accepts `currentPassword` and `newPassword`. A successful change returns 204. Every existing session, including the current session, requires sign-in at its next authenticated request. New passwords require at least 12 characters and at most 72 UTF-8 bytes.

| Response | Meaning |
| --- | --- |
| 400 | Invalid fields, incompatible dates, or an ineligible flat |
| 401 | Sign-in required or credentials no longer valid |
| 403 | Missing CSRF token or insufficient role |
| 404 | Resource unavailable |
| 409 | Concurrent or conflicting account or business state |
| 429 | Login or registration attempt limit reached |

## Public routes

| Method and path | Response or input |
| --- | --- |
| GET /api/units | Array of `building,flat,floor,portion,side,kind` covering all 240 positions. Building and flat numbers are strings with leading zeroes. |
| GET /api/vacancies | Array of `building,flat,floor,portion,side,verifiedOn,expiresOn`. Both flat and side are null when disclosure is withheld. Optional query parameters are building, floor and portion. |
| GET /api/notices | Published, currently visible public notice records. |
| GET /api/events | Published, currently visible public event records. |
| POST /api/register | `fullName,phone,email?,building,flat,password,verificationDetails,acceptedTerms`. Create a pending application. A valid submission returns 202. A repeated phone receives the same response and preserves its original application. |
| GET /actuator/health | Spring health status on the API origin. |

`portion` and `side` are either LEFT or RIGHT. Both reference a person facing the building. `side` is relative to that portion's independent staircase. The office record is B-06/01, floor 1, RIGHT portion, RIGHT side, kind OFFICE. All 239 other positions have kind RESIDENTIAL. A public unit record contains geometry only.

## Resident routes

| Method and path | Response or input |
| --- | --- |
| GET /api/resident/overview | Counts of the resident's open requests, visible notices and upcoming published events. |
| GET /api/resident/notices | Published, currently visible public and resident notices. |
| GET /api/resident/events | Published, currently visible public and resident events. |
| GET /api/resident/requests | Own requests with `id,title,description,category,status,submittedAt,building,flat,history`. History entries contain status, response and occurredAt. |
| POST /api/resident/requests | `title,description,category`. Returns 201 and the new request id. |
| GET /api/resident/requests/{id}/updates | Own request history with `status,response,occurredAt`. |

## Society office routes

These routes require an active OFFICE_STAFF or SUPER_ADMIN account unless a stricter role is specified.

| Method and path | Response or input |
| --- | --- |
| GET /api/admin/overview | Counts for buildings, residences, offices, verified residents, applications, open maintenance requests, current public rentals and upcoming events. |
| GET /api/admin/applications | Pending applicants with id, fullName, phone, email, building, flat, floor, portion, side, verificationDetails and submittedAt. |
| POST /api/admin/applications/{id}/review | `decision` of APPROVE or REJECT. Returns 204. A conflicting second approval for the same residential flat returns 409. |
| GET /api/admin/residents | Reviewed accounts with identity, status and the corrected physical unit position. |
| POST /api/admin/residents/{id}/status | `action` of SUSPEND, REINSTATE or DEACTIVATE and a required `reason`. Returns 204 and revokes previous sessions. Approve a replacement resident through the pending application workflow. |
| GET /api/admin/vacancies | Existing internal availability records with unit coordinates, availability, publication fields and dates. |
| PUT /api/admin/vacancies/{building}/{flat} | `published,showFlat,expiresOn?,availability?`. Publication requires AVAILABLE_FOR_RENT and a current expiry. The server stamps the verification date. Returns 204. |
| GET /api/admin/posts | All notice and event records, including drafts. |
| POST /api/admin/posts | Create a post. Returns 201 and id. |
| PUT /api/admin/posts/{id} | Replace the editable fields of a post. Returns 204. |
| GET /api/admin/requests | Resident maintenance requests for review. |
| POST /api/admin/requests/{id}/updates | `status,response`. Returns 204 and appends a resident-visible history entry. |
| GET /api/admin/audit | SUPER_ADMIN only. Most recent 200 actions with id, actorName, action, subject and occurredAt. |

Posts contain `id,type,title,description,category,publicVisible,published,publishAt,expiresAt,startsAt,endsAt,location`. Exclude id when writing. Type is NOTICE or EVENT. Events require start and end times. An unpublished post is a draft. A future publication time schedules release. Expiry removes a post from public and resident reads.

Vacancy availability values are OCCUPIED, VACANT, AVAILABLE_FOR_RENT, UNDER_MAINTENANCE and UNAVAILABLE. Internal status and publication are independent. The public response includes only explicitly published current rental offers. An office account can withdraw publication immediately by setting published to false.

Maintenance update statuses are UNDER_REVIEW, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED and REJECTED. New requests start as SUBMITTED. Every office update records its author and time.

## Managed galleries

| Method and path | Response or input |
| --- | --- |
| GET /api/gallery/albums | Public albums and their approved photos. A photo requires a published album, recorded consent and individual publication. |
| GET /api/gallery/photos/{id} | JPEG response subject to the same consent and publication checks. |
| GET /api/admin/gallery/albums | Published and draft albums and photo review state. |
| GET /api/admin/gallery/photos/{id} | Staff preview of a processed JPEG. |
| POST /api/admin/gallery/albums | `title`. Creates a draft and returns its id. |
| PUT /api/admin/gallery/albums/{id} | `published` controls album visibility. |
| POST /api/admin/gallery/albums/{id}/photos | Multipart form with `file` and `caption`, with the usual CSRF header. Accepts JPEG and PNG of up to 4 MiB. The decoder limits input to 24 megapixels and 16,000 pixels per edge, then re-encodes it as a JPEG with a longest edge of up to 1,600 pixels. |
| PUT /api/admin/gallery/photos/{id}/review | `consent,published`. Publishing requires affirmative consent. |

## Finance sandbox

The local profile uses a separate PostgreSQL sandbox ledger. Amounts are BDT decimals. A SUPER_ADMIN issues an invoice for an active resident. Residents can read their own invoices and submit simulated outcomes. The service records each payment against its invoice and owner.

| Method and path | Response or input |
| --- | --- |
| GET /api/admin/finance/invoices | Sandbox invoice register for finance administrators. |
| POST /api/admin/finance/invoices | `building,flat,period,dueDate,items`. Period is YYYY-MM, dueDate is YYYY-MM-DD and each line has description and amount. Returns 201 and id. |
| GET /api/resident/finance/invoices | Owned invoices with period, due date, total, receipt reference and settlement time. |
| GET /api/resident/finance/invoices/{id}/items | Invoice line descriptions and decimal amounts. |
| POST /api/resident/finance/invoices/{id}/payment | `reference` is a client-generated UUID for a single attempt. `scenario` accepts SUCCESS, FAILURE or CANCEL. The endpoint computes the amount and returns reference, outcome and amount. Reuse the same reference when retrying that attempt. |
| GET /api/resident/finance/invoices/{id}/document | Download the sandbox invoice or settled receipt as a PDF. |

## Local development

### Community services

Residents read their service board at `GET /api/resident/services`. It contains moderated reports, the resident’s own submissions, published verified contacts, notifications and local preview passes. Office staff use `GET /api/admin/services` for moderation and directory maintenance. Both routes require an active session.

| Action | Method and path |
|---|---|
| Submit a lost or found report | `POST /api/resident/services/reports` with kind, title and details |
| Resolve your own report | `POST /api/resident/services/reports/{id}/resolve` |
| Moderate a report | `POST /api/admin/services/reports/{id}/review` with decision PUBLISHED or DECLINED |
| Add or update a verified contact | `POST /api/admin/services/contacts` or `PUT /api/admin/services/contacts/{id}` with label, phone, published and verified |
| Mark an owned notification as read | `POST /api/resident/services/notifications/{key}/read` |
| Create a local visitor pass | `POST /api/resident/services/passes` with a duration of 1–1,440 minutes in the minutes field |
| Revoke an owned pass | `POST /api/resident/services/passes/{id}/revoke` |
| Check a scanned local token | `POST /api/admin/services/passes/verify` with the token in the request body |

The visitor endpoints run only under Spring’s local profile. Issue returns an opaque token once. The browser renders its QR locally, PostgreSQL stores its hash, and audit entries record the pass ID. The verification result contains only a validity flag. Notifications use the resident’s invoice, receipt, approval, maintenance and currently visible notice records.

### Startup

`mvn -f backend/pom.xml verify` runs the Spring suite against a disposable, loopback-only PostgreSQL server. `mvn -f backend/pom.xml spring-boot:test-run` launches the same database foundation and the actual HTTP application for UI development. Use synthetic data in this disposable preview. The optional `SERVER_PORT` environment setting changes its HTTP port.

For persistent local development use Docker Compose and set `DATABASE_PASSWORD` before startup. Compose binds HTTP services to loopback and keeps PostgreSQL on its internal network. On first startup the local Spring profile can create a staff login from `KHE_LOCAL_OFFICE_PHONE` and `KHE_LOCAL_OFFICE_PASSWORD`. To exercise system administration on a fresh local account, explicitly set `KHE_LOCAL_OFFICE_ROLE=SUPER_ADMIN`. Startup preserves credentials and roles for existing accounts.

For the full browser workflow, install frontend dependencies and the Playwright Chromium browser. From the repository root run `mvn -f backend/pom.xml -Dtest=LivePortalTest -Dkhe.live-portal=true test` (quote each `-D` argument in PowerShell). The test allocates separate loopback ports, starts the local-profile API over disposable PostgreSQL, and runs Playwright against an isolated Next.js working copy with generated staff credentials.

On a memory-constrained machine, set `KHE_TEST_NEXT_ORIGIN` to an already running local Next.js instance for this checkout. The test's loopback proxy then forwards page requests to that instance and API requests to the disposable Spring server. The existing site's database remains separate.

Alternatively run the frontend production build, then set `KHE_TEST_BUILT_SITE=true` for the Maven browser test. Playwright starts and stops a single production Next.js server and the test proxy. This avoids a second webpack compilation during the test.

## Local sandbox finance

All financial endpoints below are available under the local Spring profile. Office routes require SUPER_ADMIN. Resident routes always check the invoice's original account.

| Method and path | Operation |
| --- | --- |
| GET /api/admin/finance/invoices | List sandbox invoices and settlement references |
| POST /api/admin/finance/invoices | Issue one invoice with building, flat, period, dueDate and items of description and amount |
| GET /api/admin/finance/rates | List configured monthly charges |
| POST /api/admin/finance/rates | Save label, decimal amount and enabled flag |
| POST /api/admin/finance/batch | Issue configured charges for period and dueDate to active residential accounts, skipping existing unit-month invoices |
| GET /api/admin/finance/report.csv | Export the sandbox ledger with an audit entry |
| GET /api/resident/finance/invoices | List the caller's invoices |
| GET /api/resident/finance/invoices/{id}/items | Read the caller's invoice lines |
| POST /api/resident/finance/invoices/{id}/payment | Submit a UUID reference and SUCCESS, FAILURE or CANCEL sandbox scenario |
| GET /api/resident/finance/invoices/{id}/document | Download an authenticated invoice or settled receipt as PDF |

The payment adapter verifies the reference and amount before the transactional ledger accepts the result. Invoice row locks and a unique settled-payment index prevent duplicate settlement. Reusing an attempt reference returns its earlier result. Configured rate changes affect later invoices. Existing line items retain their issued values.

PDF generation uses Apache PDFBox and an embedded Noto Sans font, with its license shipped in backend resources. Font characters beyond the embedded face's coverage are represented by their Unicode code point. [PDFBox](https://pdfbox.apache.org/), [Noto fonts](https://github.com/notofonts/noto-fonts).
