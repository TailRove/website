CREATE TABLE IF NOT EXISTS download_clicks (
    day_utc TEXT NOT NULL,
    version TEXT NOT NULL,
    clicks INTEGER NOT NULL CHECK (clicks > 0),
    PRIMARY KEY (day_utc, version)
) WITHOUT ROWID;
