-- The sandbox ledger is separate from all future production financial records.
CREATE TABLE sandbox_invoice (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resident_id bigint NOT NULL REFERENCES account(id),
    building varchar(4) NOT NULL,
    flat varchar(2) NOT NULL,
    unit_kind text NOT NULL DEFAULT 'RESIDENTIAL' CHECK (unit_kind='RESIDENTIAL'),
    period date NOT NULL CHECK (extract(day from period)=1),
    due_date date NOT NULL,
    issued_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (building, flat, period),
    FOREIGN KEY (building,flat,unit_kind) REFERENCES estate_unit(building,flat,kind)
);
CREATE TABLE sandbox_invoice_item (
    invoice_id bigint NOT NULL REFERENCES sandbox_invoice(id),
    line integer NOT NULL,
    description varchar(100) NOT NULL,
    amount numeric(12,2) NOT NULL CHECK (amount>0),
    PRIMARY KEY(invoice_id,line)
);
CREATE TABLE sandbox_payment (
    reference uuid PRIMARY KEY,
    invoice_id bigint NOT NULL REFERENCES sandbox_invoice(id),
    amount numeric(14,2) NOT NULL CHECK (amount>0),
    outcome text NOT NULL CHECK (outcome IN ('SETTLED','FAILED','CANCELLED')),
    recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX sandbox_settle_once ON sandbox_payment(invoice_id) WHERE outcome='SETTLED';
