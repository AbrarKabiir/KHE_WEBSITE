ALTER TABLE account
    ADD COLUMN mfa_last_step bigint NOT NULL DEFAULT -1,
    ADD COLUMN mfa_window_until timestamptz NOT NULL DEFAULT '-infinity',
    ADD COLUMN mfa_attempts integer NOT NULL DEFAULT 0;
