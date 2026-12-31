CREATE TABLE IF NOT EXISTS download_clicks (
    day_utc TEXT NOT NULL,
    version TEXT NOT NULL,
    clicks INTEGER NOT NULL CHECK (clicks > 0),
    PRIMARY KEY (day_utc, version)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS download_placements (
    day_utc TEXT NOT NULL,
    version TEXT NOT NULL,
    placement TEXT NOT NULL CHECK (placement IN ('nav','hero','install','footer','guide','switch','platforms')),
    clicks INTEGER NOT NULL CHECK (clicks > 0),
    PRIMARY KEY (day_utc, version, placement)
) WITHOUT ROWID;
