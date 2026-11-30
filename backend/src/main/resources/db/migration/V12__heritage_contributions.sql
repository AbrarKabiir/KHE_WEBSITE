CREATE TABLE heritage_entry (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    year integer NOT NULL CHECK (year BETWEEN 1 AND 9999),
    title varchar(140) NOT NULL,
    story varchar(2000) NOT NULL,
    source_note varchar(600) NOT NULL,
    submitted_by bigint NOT NULL REFERENCES account(id),
    status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PUBLISHED','WITHDRAWN')),
    revision integer NOT NULL DEFAULT 1
);
