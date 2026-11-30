CREATE TABLE account (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name varchar(100) NOT NULL,
    phone varchar(20) UNIQUE NOT NULL,
    email varchar(254),
    password_hash varchar(255) NOT NULL,
    role text NOT NULL CHECK (role IN ('RESIDENT','OFFICE_STAFF','SUPER_ADMIN')),
    status text NOT NULL CHECK (status IN ('PENDING','ACTIVE','REJECTED','SUSPENDED','DEACTIVATED')),
    building varchar(4),
    flat varchar(2),
    unit_kind text NOT NULL DEFAULT 'RESIDENTIAL' CHECK (unit_kind = 'RESIDENTIAL'),
    verification_details varchar(400),
    terms_accepted_at timestamptz,
    submitted_at timestamptz NOT NULL DEFAULT current_timestamp,
    CHECK ((role = 'RESIDENT' AND building IS NOT NULL AND flat IS NOT NULL AND terms_accepted_at IS NOT NULL)
        OR (role <> 'RESIDENT' AND building IS NULL AND flat IS NULL)),
    FOREIGN KEY (building, flat, unit_kind) REFERENCES estate_unit(building, flat, kind)
);
CREATE UNIQUE INDEX one_active_account_per_unit ON account(building, flat) WHERE status = 'ACTIVE' AND role = 'RESIDENT';

CREATE TABLE vacancy (
    building varchar(4) NOT NULL,
    flat varchar(2) NOT NULL,
    unit_kind text NOT NULL DEFAULT 'RESIDENTIAL' CHECK (unit_kind = 'RESIDENTIAL'),
    availability text NOT NULL CHECK (availability IN ('OCCUPIED','VACANT','AVAILABLE_FOR_RENT','UNDER_MAINTENANCE','UNAVAILABLE')),
    published boolean NOT NULL DEFAULT false,
    show_flat boolean NOT NULL DEFAULT false,
    verified_on date NOT NULL,
    expires_on date,
    CHECK (NOT published OR (availability = 'AVAILABLE_FOR_RENT' AND expires_on IS NOT NULL AND expires_on >= verified_on)),
    PRIMARY KEY (building,flat),
    FOREIGN KEY (building,flat,unit_kind) REFERENCES estate_unit(building,flat,kind)
);
CREATE TABLE audit_log (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id bigint NOT NULL REFERENCES account(id),
    action varchar(80) NOT NULL,
    subject varchar(100) NOT NULL,
    occurred_at timestamptz NOT NULL DEFAULT current_timestamp
);

CREATE TABLE community_post (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type text NOT NULL CHECK (type IN ('NOTICE','EVENT')),
    title varchar(160) NOT NULL,
    description text NOT NULL,
    category varchar(80) NOT NULL,
    public_visible boolean NOT NULL,
    published boolean NOT NULL DEFAULT false,
    publish_at timestamptz NOT NULL,
    expires_at timestamptz,
    starts_at timestamptz,
    ends_at timestamptz,
    location varchar(160),
    CHECK (expires_at IS NULL OR expires_at > publish_at),
    CHECK (type <> 'EVENT' OR (starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at >= starts_at))
);

CREATE TABLE maintenance_request (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resident_id bigint NOT NULL REFERENCES account(id),
    title varchar(140) NOT NULL,
    description varchar(2000) NOT NULL,
    category varchar(60) NOT NULL,
    submitted_at timestamptz NOT NULL DEFAULT current_timestamp,
    status text NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED','UNDER_REVIEW','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED','REJECTED'))
);
CREATE TABLE maintenance_update (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id bigint NOT NULL REFERENCES maintenance_request(id),
    actor_id bigint NOT NULL REFERENCES account(id),
    status text NOT NULL,
    response varchar(1000) NOT NULL,
    occurred_at timestamptz NOT NULL DEFAULT current_timestamp
);
