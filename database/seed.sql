-- Synthetic examples. Only insert new rows. Do not touch user-created orders.
WITH demo(n,name,address,item,cod,state) AS (VALUES
 (1,'Nguyễn Minh Anh','Cầu Giấy, Hà Nội','Áo khoác',850000,'assigned'),
 (2,'Trần Đức Huy','Hoàn Kiếm, Hà Nội','Bộ ấm trà',450000,'out'),
 (3,'Lê Hà My','Tây Hồ, Hà Nội','Sách',185000,'done'),
 (4,'Đỗ Khánh Linh','Ba Đình, Hà Nội','Giày thể thao',620000,'assigned'),
 (5,'Phạm Việt Hoàng','Đống Đa, Hà Nội','Tai nghe',0,'out'),
 (6,'Bùi Ngọc Hà','Long Biên, Hà Nội','Túi xách',290000,'done'),
 (7,'Vũ Tuấn Kiệt','Hai Bà Trưng, Hà Nội','Tài liệu',0,'done'),
 (8,'Trần Thanh Mai','Cầu Giấy, Hà Nội','Đồ gia dụng',395000,'assigned'))
INSERT OR IGNORE INTO orders(id,request_key,digest,name,address,item,grams,cod,service,pickup,note,fragile,state,courier,created,fixture)
SELECT 'VNP-00'||n,'seed'||n,'seed',name,address,item,650,cod,CASE WHEN n%2 THEN 'Chuyển phát nhanh' ELSE 'Tiêu chuẩn' END,'Thu gom tận nơi','Không cho xem hàng',0,state,'A1',unixepoch()*1000-n*3600000,n FROM demo;
INSERT INTO events(oid,at,label) SELECT id,created+60000,'Đã quét mã · Đang phát' FROM orders WHERE request_key LIKE 'seed%' AND state IN ('out','done') AND NOT EXISTS(SELECT 1 FROM events WHERE oid=orders.id AND label LIKE 'Đã quét%');
INSERT INTO events(oid,at,label) SELECT id,created+120000,'Phát thành công' FROM orders WHERE request_key LIKE 'seed%' AND state='done' AND NOT EXISTS(SELECT 1 FROM events WHERE oid=orders.id AND label='Phát thành công');
