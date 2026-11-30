CREATE TABLE sandbox_charge (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    label varchar(100) NOT NULL UNIQUE CHECK (length(trim(label)) > 0),
    amount numeric(12,2) NOT NULL CHECK (amount > 0),
    enabled boolean NOT NULL DEFAULT true
);
