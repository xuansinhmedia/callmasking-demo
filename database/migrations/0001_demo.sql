CREATE TABLE orders (
 id TEXT PRIMARY KEY,
 request_key TEXT UNIQUE NOT NULL,
 digest TEXT NOT NULL,
 name TEXT NOT NULL, address TEXT NOT NULL, item TEXT NOT NULL,
 grams INTEGER NOT NULL CHECK(grams>0), cod INTEGER NOT NULL CHECK(cod>=0),
 service TEXT NOT NULL, pickup TEXT NOT NULL, note TEXT NOT NULL, fragile INTEGER NOT NULL,
 state TEXT NOT NULL, courier TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
 created INTEGER NOT NULL, fixture INTEGER NOT NULL DEFAULT 1,
 due INTEGER, reason TEXT
);
CREATE TABLE events (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 oid TEXT NOT NULL REFERENCES orders(id), at INTEGER NOT NULL, label TEXT NOT NULL
);
CREATE INDEX events_order ON events(oid,seq);
CREATE TABLE calls(
 id TEXT PRIMARY KEY, oid TEXT NOT NULL REFERENCES orders(id),
 actor TEXT NOT NULL, created INTEGER NOT NULL, answered INTEGER,
 result TEXT, ended INTEGER
);
CREATE UNIQUE INDEX one_demo_receiver ON calls((1)) WHERE result IS NULL;
CREATE TRIGGER accepted AFTER INSERT ON orders BEGIN
 INSERT INTO events(oid,at,label) VALUES(NEW.id,NEW.created,'Đã tạo đơn hàng'),(NEW.id,NEW.created,'Đã tiếp nhận bưu gửi');
END;
CREATE TRIGGER moved AFTER UPDATE OF version ON orders BEGIN
 INSERT INTO events(oid,at,label) VALUES(NEW.id,unixepoch('subsec')*1000,
 CASE WHEN OLD.courier<>NEW.courier THEN 'Đã bàn giao cho bưu tá A2'
 WHEN NEW.state='out' THEN 'Đã quét mã · Đang phát'
 WHEN NEW.state='done' THEN 'Phát thành công'
 WHEN NEW.state='cancel' THEN 'Đã hủy đơn'
 ELSE 'Hẹn phát lại · '||NEW.reason END);
 INSERT INTO events(oid,at,label) SELECT NEW.id,unixepoch('subsec')*1000,'Đã thu hồi quyền gọi (mô phỏng)' WHERE NEW.state IN ('done','cancel');
END;
CREATE TRIGGER call_end AFTER UPDATE OF result ON calls WHEN OLD.result IS NULL AND NEW.result IS NOT NULL BEGIN
 INSERT INTO events(oid,at,label) VALUES(NEW.oid,NEW.ended,'Đã gọi · '||
 CASE NEW.result WHEN 'answered' THEN 'Đã nghe máy · '||CAST((NEW.ended-NEW.answered)/1000 AS INTEGER)||' giây'
 WHEN 'rejected' THEN 'Từ chối' ELSE 'Không nghe máy' END);
END;
