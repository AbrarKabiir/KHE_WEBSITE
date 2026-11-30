ALTER TABLE community_post
    ADD COLUMN pinned boolean NOT NULL DEFAULT false,
    ADD COLUMN priority text NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('NORMAL','IMPORTANT','EMERGENCY')),
    ADD COLUMN notice_pdf bytea CHECK (octet_length(notice_pdf) BETWEEN 1 AND 4194304),
    ADD COLUMN rsvp_enabled boolean NOT NULL DEFAULT false,
    ADD COLUMN album_id bigint REFERENCES gallery_album(id) ON DELETE SET NULL,
    ADD CHECK (type = 'NOTICE' OR (NOT pinned AND priority = 'NORMAL' AND notice_pdf IS NULL)),
    ADD CHECK (type = 'EVENT' OR (NOT rsvp_enabled AND album_id IS NULL));

CREATE TABLE event_rsvp (
    post_id bigint NOT NULL REFERENCES community_post(id) ON DELETE CASCADE,
    resident_id bigint NOT NULL REFERENCES account(id),
    PRIMARY KEY (post_id, resident_id)
);
