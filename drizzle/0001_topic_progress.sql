CREATE TABLE topic_progress (
  owner TEXT NOT NULL,
  topic TEXT NOT NULL,
  done INTEGER NOT NULL CHECK (done IN (0,1)),
  weakness TEXT NOT NULL,
  version TEXT NOT NULL,
  PRIMARY KEY (owner,topic)
);
