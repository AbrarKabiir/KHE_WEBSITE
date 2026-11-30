CREATE TABLE building (
    id varchar(4) PRIMARY KEY CHECK (id ~ '^B-(0[1-9]|1[0-2])$')
);

CREATE TABLE estate_unit (
    building varchar(4) NOT NULL REFERENCES building(id),
    flat varchar(2) NOT NULL CHECK (flat ~ '^(0[1-9]|1[0-9]|20)$'),
    floor integer GENERATED ALWAYS AS (((flat::integer - 1) % 10) / 2 + 1) STORED,
    portion text GENERATED ALWAYS AS (CASE WHEN flat::integer <= 10 THEN 'RIGHT' ELSE 'LEFT' END) STORED,
    side text GENERATED ALWAYS AS (CASE WHEN flat::integer % 2 = 1 THEN 'RIGHT' ELSE 'LEFT' END) STORED,
    kind text GENERATED ALWAYS AS (
        CASE WHEN building = 'B-06' AND flat = '01' THEN 'OFFICE' ELSE 'RESIDENTIAL' END
    ) STORED,
    PRIMARY KEY (building, flat),
    UNIQUE (building, flat, kind)
);

INSERT INTO building (id)
SELECT 'B-' || lpad(n::text, 2, '0') FROM generate_series(1, 12) n;
INSERT INTO estate_unit (building, flat)
SELECT id, lpad(n::text, 2, '0') FROM building CROSS JOIN generate_series(1, 20) n;
