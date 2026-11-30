CREATE TABLE community_report (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resident_id bigint NOT NULL REFERENCES account(id),
    kind text NOT NULL CHECK(kind IN ('LOST','FOUND')),
    title varchar(120) NOT NULL,
    details varchar(600) NOT NULL,
    status text NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','PUBLISHED','DECLINED','RESOLVED')),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX community_report_owner ON community_report(resident_id,id DESC);
CREATE INDEX community_report_status ON community_report(status,id DESC);

CREATE TABLE directory_contact (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    label varchar(100) NOT NULL,
    phone varchar(25) NOT NULL,
    published boolean NOT NULL,
    verified_on date NOT NULL
);

CREATE TABLE local_visitor_pass (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resident_id bigint NOT NULL REFERENCES account(id),
    token_hash char(64) UNIQUE NOT NULL,
    issued_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    CHECK(expires_at>issued_at AND expires_at<=issued_at+interval '24 hours')
);
CREATE INDEX visitor_pass_owner ON local_visitor_pass(resident_id,id DESC);

CREATE TABLE notification_read (
    resident_id bigint NOT NULL REFERENCES account(id),
    source_key varchar(80) NOT NULL,
    read_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(resident_id,source_key)
);

CREATE VIEW resident_notification AS
SELECT resident_id,'invoice-'||id AS source_key, 'Sandbox invoice issued'::text AS title,issued_at AS occurred_at
FROM sandbox_invoice
UNION ALL SELECT i.resident_id,'receipt-'||p.reference,'Sandbox receipt available',p.recorded_at
FROM sandbox_payment p JOIN sandbox_invoice i ON i.id=p.invoice_id WHERE p.outcome='SETTLED'
UNION ALL SELECT r.resident_id,'request-'||u.id,'Maintenance update: '||lower(replace(u.status,'_',' ')),u.occurred_at
FROM maintenance_update u JOIN maintenance_request r ON r.id=u.request_id
UNION ALL SELECT a.id,'approval-'||l.id,'Resident registration approved',l.occurred_at
FROM audit_log l JOIN account a ON l.subject=a.id::text WHERE l.action='APPLICATION_APPROVE'
UNION ALL SELECT a.id,'notice-'||p.id,p.title,p.publish_at FROM community_post p JOIN account a
ON a.role='RESIDENT' AND a.status='ACTIVE' AND p.publish_at>=a.submitted_at
WHERE p.type='NOTICE' AND p.published AND p.publish_at<=now() AND (p.expires_at IS NULL OR p.expires_at>now());
