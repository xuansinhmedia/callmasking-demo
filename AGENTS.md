# Quy ước phát triển callmasking-demo

## Mục tiêu và tài liệu

Đọc docs/PRD-VNPost.md, docs/VNPost-Research.md và docs/Demo-Runbook.md trước khi sửa. Đối chiếu https://its-pnm-research.levisnickaster.chatgpt.site/#staging khi kết nối vConnect. Đặc tả v0.1 là đề xuất. Nếu thiếu API thật, làm phần mô phỏng độc lập và ghi rõ điều chưa xác minh. Báo cáo bằng tiếng Việt.

## Ranh giới bắt buộc

- Phát triển Merchant Portal VNPost, PWA bưu tá, màn hình nhận cuộc gọi mô phỏng và API nghiệp vụ. Nhận diện cố định theo từng hãng. Không có Demo Control Center, trang tải logo, trang cấu hình hay Live Monitor riêng.
- vConnect staging sở hữu hoàn toàn Mask, kho X, binding, quyền nối thoại và SBC. Không triển khai logic này trong Worker, D1 hoặc browser. Không tạo /resolve. Không dùng số thật làm phương án dự phòng.
- Chỉ dùng phản hồi giả lập định trước trong chế độ mô phỏng. Không gọi tel: hoặc gửi yêu cầu ra mạng thoại ở chế độ này. Hiển thị rõ chế độ trên các màn hình. Không đổi chế độ qua query string.
- Chỉ cập nhật hành trình theo sự kiện nghiệp vụ và kết quả cuối. Không dựng luồng SIP trực tiếp, WebSocket hoặc hệ thống tính cước trong bản đầu.
- Không thu mật khẩu VNPost, không tích hợp dịch vụ chính thức hoặc dùng dữ liệu khách thật. Giao diện thử dùng tài khoản riêng, nhãn DEMO, không tự nhận là sản phẩm chính thức.

## Kiến trúc đề xuất

Nếu repo trống, dùng TypeScript strict, React + Vite cho frontend, Cloudflare Workers Static Assets, Hono và D1. Một Worker cho VNPost. Tách module nghiệp vụ, trình bày và adapter. Dùng pnpm và lockfile nếu repo chưa chọn công cụ. Nếu repo có sẵn, đọc cấu trúc trước và giữ công cụ hiện tại khi tương thích.

- apps/vnpost chứa màn hình shop và mẫu tem. apps/shipper chứa PWA. Có thể build thành một SPA theo route trong giai đoạn đầu.
- worker chứa API cùng origin /api/* và hai adapter simulator, vconnect. Tránh trả index.html cho API lỗi. packages/contracts chứa kiểu dữ liệu và validation runtime. database/migrations chứa SQL tuần tự. Giữ seed local riêng.
- Biến môi trường đề xuất CUSTOMER=vnpost, CALL_PROVIDER=simulator hoặc vconnect, D1 binding DB. Chỉ dùng VCONNECT_BASE_URL, VCONNECT_TOKEN và VCONNECT_WEBHOOK_TOKEN ở backend staging. Khóa hai chiều riêng biệt. Không nhúng token vào VITE_*, Git hoặc log.
- Kiểm tra vai trò, tuyến và người đang phụ trách trên server cho từng thao tác. Không tin caller do client gửi. Chống truy cập chéo đơn bằng ID. Không lưu số thật vào dữ liệu sự kiện, bộ nhớ trình duyệt, mã vạch hoặc bản in bảo mật. Tách DTO theo vai trò. Không gửi dữ liệu chưa lọc rồi che bằng CSS.
- Service worker chỉ cache tài nguyên giao diện tĩnh. Không cache trang in, API hay thông tin cá nhân. Không xếp hàng gọi khi offline. Dùng truy vấn D1 có tham số, ràng buộc duy nhất và kiểm soát phiên bản cho thao tác đồng thời.
- Webhook phải xác thực, đối chiếu đơn, chống trùng và lưu xong trước khi ACK. Không tự chuyển môi trường khi thiếu secret. Giữ UTC trong dữ liệu và hiển thị giờ Việt Nam.
- Tên miền dự kiến vnpost.demo.smartcall.vn. Không thay đổi DNS, gửi cuộc gọi thật hoặc chạy migration từ xa trong tác vụ phát triển local. Không dùng chung database với khách hàng khác.

## Cách làm và kiểm chứng

Bắt đầu bằng lát cắt tạo đơn → xem tem → in lại. Ưu tiên chạy được qua Worker và D1 local. Sau đó hoàn thiện quét, phân công, cuộc gọi giả lập và timeline. Không dừng ở mockup. Khi thêm package scripts, cung cấp lệnh dev, db:migrate:local, db:seed:local, typecheck, test và build. Ghi lệnh thực tế vào README. Không ghi đè dữ liệu người dùng khi seed.

Chạy typecheck, test, build và các ca PRD liên quan khi đã có mã. Kiểm thử nghiệp vụ bằng fixture giả và test API với D1 local. Test trình duyệt ở 360, 390 và 1366 px. Kiểm tra một trang in 100 × 150 mm và giải mã QR/barcode. Tách kết quả đã chạy trong môi trường local khỏi ca phải dùng điện thoại, máy in và staging thật. Cuối mỗi lượt nêu thay đổi, cách chạy, kiểm thử đã qua, lỗi còn lại và phụ thuộc ngoài repo. Không báo đã nghiệm thu nếu chỉ mô phỏng.
