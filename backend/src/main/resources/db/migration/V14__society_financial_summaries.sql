CREATE TABLE society_financial_summary (
    period date PRIMARY KEY CHECK (extract(day FROM period)=1),
    income numeric(14,2) NOT NULL CHECK (income>=0),
    expenses numeric(14,2) NOT NULL CHECK (expenses>=0),
    published boolean NOT NULL DEFAULT false,
    updated_at timestamptz NOT NULL DEFAULT now(),
    revision integer NOT NULL DEFAULT 1
);
