ALTER TABLE account ADD COLUMN auth_version bigint NOT NULL DEFAULT 0;
ALTER TABLE account ADD COLUMN status_reason varchar(400);
