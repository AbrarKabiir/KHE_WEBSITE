ALTER TABLE account
    ADD COLUMN recovery_hash bytea,
    ADD COLUMN recovery_expires_at timestamptz,
    ADD COLUMN recovery_version bigint;
