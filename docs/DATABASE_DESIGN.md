# PostgreSQL estate model

Flyway SQL under backend/src/main/resources/db/migration is authoritative. The initial migration inserts B-01 through B-12 and flats 01 through 20 for each. Generated fields derive floor, portion, staircase side and use class directly from that key.

| Floor | Left portion, left / right of staircase | Right portion, left / right of staircase |
|---|---|---|
| 1 | 12 / 11 | 02 / 01 |
| 2 | 14 / 13 | 04 / 03 |
| 3 | 16 / 15 | 06 / 05 |
| 4 | 18 / 17 | 08 / 07 |
| 5 | 20 / 19 | 10 / 09 |

B-06/01 has OFFICE use. Composite foreign keys allow residential account, vacancy and invoice rows only for RESIDENTIAL units. A partial unique index admits one active primary account per flat. Resident ownership on service requests and invoices survives a change of occupant.

```mermaid
erDiagram
  building ||--|{ estate_unit : contains
  estate_unit ||--o{ account : houses
  estate_unit ||--o| vacancy : records
  account ||--o{ audit_log : acts
  account ||--o{ maintenance_request : submits
  maintenance_request ||--o{ maintenance_update : receives
  gallery_album ||--o{ gallery_photo : contains
  account ||--o{ sandbox_invoice : receives
  sandbox_invoice ||--|{ sandbox_invoice_item : comprises
  sandbox_invoice ||--o{ sandbox_payment : tracks
```

Community posts carry a type, audience, publication time, expiry and optional event schedule. Public queries exclude drafts, resident-only content and expired records. A vacancy requires explicit public approval, rentable availability and a current expiry. Withholding a flat number also withholds its staircase side.

Each gallery album and photograph starts private. The database permits photo publication only while its consent flag is set. Public photo and album queries require album publication, photo publication and photo consent. Staff actions create audit records in the same transaction as the review. The database holds the processed JPEG and caption.

Sandbox invoice items use NUMERIC(12,2). Each invoice stores its original account and unit and is unique per flat and billing month. Row locking serializes settlement, request references deduplicate retries, and a partial unique index permits only one settled payment per invoice.
