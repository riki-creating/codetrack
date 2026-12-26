CREATE TABLE user_items (
  owner TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('saved','log','questions')),
  item_id TEXT NOT NULL,
  version TEXT NOT NULL,
  payload TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (owner,kind,item_id)
);
--> statement-breakpoint
CREATE TABLE contest_alerts (
  owner TEXT NOT NULL,
  contest_id TEXT NOT NULL,
  start_time INTEGER NOT NULL,
  remind_at INTEGER NOT NULL,
  request_id TEXT NOT NULL,
  message_id TEXT,
  created INTEGER NOT NULL,
  PRIMARY KEY (owner,contest_id)
);
--> statement-breakpoint
CREATE INDEX alerts_by_time ON contest_alerts (remind_at);
