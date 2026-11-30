CREATE TABLE gallery_album (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title varchar(120) NOT NULL CHECK (length(trim(title)) > 0),
    published boolean NOT NULL DEFAULT false
);

CREATE TABLE gallery_photo (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    album_id bigint NOT NULL REFERENCES gallery_album(id),
    caption varchar(240) NOT NULL CHECK (length(trim(caption)) > 0),
    jpeg bytea NOT NULL CHECK (octet_length(jpeg) BETWEEN 1 AND 4194304),
    consent boolean NOT NULL DEFAULT false,
    published boolean NOT NULL DEFAULT false,
    CHECK (NOT published OR consent)
);
CREATE INDEX gallery_photo_album ON gallery_photo(album_id, id);
