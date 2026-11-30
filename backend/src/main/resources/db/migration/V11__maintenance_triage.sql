ALTER TABLE maintenance_request
    ADD COLUMN priority text NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW','NORMAL','HIGH','URGENT')),
    ADD COLUMN assignee_id bigint REFERENCES account(id);

CREATE TABLE maintenance_photo (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id bigint NOT NULL REFERENCES maintenance_request(id) ON DELETE CASCADE,
    jpeg bytea NOT NULL
);
CREATE INDEX maintenance_photo_request ON maintenance_photo(request_id,id);
