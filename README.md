# callmasking-demo · Vietnam Post

Bản diễn tập cục bộ gồm Merchant Portal, Shipper PWA và máy nhận cuộc gọi mô phỏng. React + TypeScript + Vite, Hono trên Cloudflare Workers, D1 local. Tất cả tên, số và trạng thái thoại đều là dữ liệu thử. Không dùng thông tin khách hàng thật.

## Chạy trên máy phát triển

Dùng Node.js 24, pnpm 11.25.0 (theo packageManager). Từ thư mục gốc sau khi clone:

```sh
pnpm install --frozen-lockfile
pnpm db:migrate:local
pnpm db:seed:local
pnpm dev
```

Mở ba tab cùng origin. Dùng Chrome hoặc trình duyệt có hỗ trợ camera. Khi chỉnh frontend, chạy lại pnpm dev để build lại assets. Worker đọc D1 local ở .wrangler. Seed tạo tám ví dụ nếu chưa có, không reset đơn đã thao tác.

| URL | Cách dùng |
|---|---|
| http://127.0.0.1:8787/ | Tạo đơn, xem và in tem theo khổ riêng 100 × 150 mm, tỷ lệ 100%, không lề, tắt đầu và chân trang. Mở lại chi tiết để theo dõi hành trình. |
| http://127.0.0.1:8787/shipper | Chọn A1, mở Quét mã, dùng camera hoặc nhập chính mã đơn vừa tạo. Bấm Gọi người nhận. |
| http://127.0.0.1:8787/receiver | Mở trước khi gọi. Bấm Nghe máy và Gác máy, hoặc Từ chối. Để quá 30 giây xem kết quả không nghe máy. |

Để thử bàn giao, chọn Bàn giao A2 trên máy A1 khi đã kết thúc cuộc gọi. Chuyển sang A2 tại trang Đơn phát, quét lại cùng tem và xác nhận phát. Demo chỉ có một máy B dùng chung, mỗi lần một cuộc gọi, tự ngắt sau 5 phút đàm thoại. Nếu các tab bị ẩn, mở lại để cập nhật. Không có âm thanh hay cuộc gọi thật. Mô phỏng hiển thị số X giả và mã in cố định cho đơn mới, không kiểm tra mã tại SBC. Đơn VNP-002 minh họa số 0 đầu. Khi tắt bảo vệ số chỉ xem mẫu tem thường.

## Kiểm thử

Mở terminal khác trong lúc pnpm dev đang chạy, dùng D1 local riêng cho diễn tập. Không thực hiện cuộc gọi đồng thời với các bài test vì dùng chung một máy nhận mẫu. Các test thêm đơn thử.

```sh
pnpm typecheck
pnpm build
pnpm test
```

Build chỉ đóng gói và chạy Wrangler dry-run. Để kiểm tra thêm giao diện, cài Python 3.12, dùng môi trường ảo rồi chạy:

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/browser.py
```

Có thể đặt CHROMIUM_BIN nếu đã có Chromium và DEMO_URL nếu đổi cổng loopback. Bài test dùng browser context không cấp quyền camera và kiểm tra đường nhập tay. Có ảnh và PDF mẫu trong test-results. Không commit dữ liệu thử, file .dev.vars, .env, .wrangler hay token.

## Việc tiếp theo cho Codex

1. Đọc [AGENTS.md](AGENTS.md), [PRD](docs/PRD-VNPost.md), [nghiên cứu](docs/VNPost-Research.md) và [runbook](docs/Demo-Runbook.md). PRD mô tả cả trạng thái mục tiêu. Bản này chỉ có simulator. Chạy lại các kiểm thử local trước thay đổi.
2. Chuẩn bị môi trường Cloudflare riêng cho vnpost.demo.smartcall.vn. Cấu hình D1 riêng thay cho ID mẫu. Tách seed mẫu khỏi migration. Chưa có DNS hay deployment. Không trỏ trực tiếp bản local lên internet.
3. Trước khi cho phép truy cập từ xa, triển khai xác thực phía máy chủ và ràng buộc vai trò, tuyến, phiên demo theo tài khoản. Hiện API khóa theo hostname loopback và chỉ chấp nhận simulator. Header X-Demo-Actor để đóng vai trên máy cá nhân, có thể tự thay đổi và không phải xác thực. Không chỉ gỡ chặn hostname. Bổ sung HTTPS, kiểm thử camera, chế độ cài đặt PWA, Safari và máy in nhiệt thật.
4. Sau khi đội thoại xác nhận [OpenAPI staging](https://its-pnm-research.levisnickaster.chatgpt.site/#staging), viết adapter gọi vConnect và webhook kết quả cuối. Thêm bảng theo dõi yêu cầu, khóa chống gửi lại, xác nhận thu hồi và đối chiếu kết quả muộn. Không xây kho số, binding hoặc SBC. Staging chưa được cấu hình phải từ chối, không ngầm chuyển sang mô phỏng.

Logo mẫu lấy từ [Vietnam Post](https://vietnampost.vn/apps/frontend/images/header/logo-fuild.png). Giao diện minh họa độc lập, không liên kết hệ thống VNPost thật.
