# Kallyanpur Housing Estate

A public estate explorer, resident portal and society office workspace for KHE in Dhaka. Next.js serves the interface. Spring Boot handles authentication, approvals and financial operations. PostgreSQL stores the 240 numbered units and community records.

## Start a persistent local installation

Install Docker with Compose v2. From the project root, copy the environment template.

```powershell
Copy-Item .env.example .env
```

Open `.env` and set `DATABASE_PASSWORD` to a unique local value. To test registration approvals, also set the optional office login fields described below. Then start the services.

```powershell
docker compose up --build -d
docker compose ps
```

Open [the local website](http://127.0.0.1:3000). The frontend proxies browser requests to Spring Boot. The API also listens directly at [local API health](http://127.0.0.1:8080/actuator/health). The database stays on the internal Compose network. `docker compose down` stops the stack and preserves its named data volume.

## Start a disposable development preview

Use JDK 21 or a compatible newer JDK, Maven 3.6.3 or later, and Node.js 24 with npm. Public routes work without an office account. To test office actions, set the optional account variables in the backend terminal before startup.

In a PowerShell terminal at the repository root, start the development API.

```powershell
$env:SERVER_PORT = '18080'
mvn -f backend/pom.xml spring-boot:test-run
```

This starts the normal application against a temporary PostgreSQL instance bound to loopback. Each restart creates a fresh database. The first run downloads Maven dependencies and PostgreSQL binaries. Wait for Spring Boot to report startup.

In a second terminal from the same repository root, run the web interface.

```powershell
Set-Location frontend
$env:KHE_API_ORIGIN = 'http://127.0.0.1:18080'
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3207
```

Open [the local development site](http://127.0.0.1:3207) or [the estate explorer](http://127.0.0.1:3207/explore). On macOS or Linux use `export NAME=value` for environment variables and `npm` in place of `npm.cmd`.

### Preview the sample estate

For a populated demonstration, set `$env:KHE_DEMO_PREVIEW = 'true'` before starting the disposable API above. In the frontend terminal, set `$env:NEXT_PUBLIC_KHE_DEMO = 'true'` before starting Next.js or building it. Both services must use loopback. Each fresh API run recreates the sample records and generates the two demo accounts’ credentials.

Find a Home shows three sample vacancies. Open Resident Portal and choose **Enter resident demo** or **Enter office demo** to explore bills, simulated payments, maintenance, events and approvals. Sign out to switch roles.

### Check the inventory

From a separate PowerShell terminal, check the data through the frontend proxy. For a Compose installation, substitute port 3000.

```powershell
$units = Invoke-RestMethod http://127.0.0.1:3207/api/units
$units.Count
$units | Where-Object kind -eq 'OFFICE' | Format-Table
```

Expect 240 units and one office. Its building is B-06, flat 01, floor 1, portion RIGHT, side RIGHT. Viewed from the front, the first floor reads **12 · stairs · 11** on the left and **02 · stairs · 01** on the right.

### Local office account

Both startup methods enable the local Spring profile. Set `KHE_LOCAL_OFFICE_PHONE` to a synthetic Bangladeshi mobile number starting with 013 through 019 and `KHE_LOCAL_OFFICE_PASSWORD` to at least 12 characters and at most 72 UTF-8 bytes. Supply these values in the Compose `.env` or export them in the Maven terminal. The optional `KHE_LOCAL_OFFICE_ROLE` defaults to `OFFICE_STAFF`. Use `SUPER_ADMIN` on a fresh local account for financial configuration and other administrator-only workflows. Bootstrap creates an account only when the phone is new. Sign in through the Resident Portal and open Administration.

### Staff authenticator setup

Spring requires a password and a six-digit authenticator code for both office roles outside the local profile. In local development, setting `KHE_MFA_SECRET_DIR` enables the same checks. Resident sign-in uses the existing password flow.

Mount a secrets directory that only the API service and the enrollment operator can read. For each verified staff account, provision a unique random 20-byte secret in the staff member's authenticator using TOTP, SHA-1, six digits and a 30-second period. Put its 32-character uppercase Base32 encoding in a file named after the account's international phone digits, followed by `.totp`. Keep this directory outside the project and web root. The API reads the file when checking a staff login. A missing key prevents privileged sign-in when MFA is required.

On the sign-in form, expand **Staff authenticator** and enter the current code. PostgreSQL records accepted time steps to prevent reuse and limits attempts for each account. Keep the server clock synchronized. The society's enrollment operator handles device replacement and key rotation. [TOTP specification](https://www.rfc-editor.org/rfc/rfc6238)

## Run checks

To rehearse database recovery, install PostgreSQL's runtime prerequisites for the embedded tests, tar and GnuPG. Run the following Maven test from the project root. If GnuPG is outside PATH, set `KHE_DRILL_GPG` and `KHE_DRILL_GPGCONF` to the executable paths.

```powershell
mvn -f backend/pom.xml "-Dkhe.backup-drill=true" "-Dtest=BackupRestoreTest" test
```

This drill creates a disposable database, applies the migrations and adds synthetic account, invoice and audit records. It shuts down that database, streams its data directory into an encrypted archive, restores into a fresh directory using the same PostgreSQL version and checks the recovered records and schema. The generated passphrase, archive and databases live in the temporary test directory. A production deployment needs independently retained recovery keys, off-host backups and a restore rehearsal on its chosen infrastructure.

From the repository root, run the API integration suite against a disposable PostgreSQL instance.

```powershell
mvn -f backend/pom.xml verify
```

From the frontend directory, install dependencies, check TypeScript, build and run the browser tests.

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Playwright starts or reuses the loopback frontend on port 3207. Use `KHE_WEB_URL` to target another running local frontend. The live account tests require a disposable backend and the explicit test settings in [the live portal test](frontend/tests/live-portal.spec.ts).

## Project references

- The [master specification](docs/PROJECT_SPECIFICATION.md) includes the authoritative front layout for all twelve buildings. The [progress record](docs/PROGRESS.md) tracks verified milestones and remaining work.
- The [architecture](docs/ARCHITECTURE.md), [database design](docs/DATABASE_DESIGN.md) and [API reference](docs/API.md) describe how the website and office operations fit together.
- The [asset manifest](docs/ASSET_MANIFEST.md) traces public imagery to supplied materials. Private signboard and bill originals live in `asssets/`. Public derivatives live in `frontend/public/`.
- The [security requirements](docs/SECURITY_REQUIREMENTS.md) and [adoption decisions](docs/ASSUMPTIONS_AND_BLOCKERS.md) cover production authorization, contact details, personal data and live payments.
