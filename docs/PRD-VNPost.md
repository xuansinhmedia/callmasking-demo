# SmartCall Demo • VNPost
## Yêu cầu sản phẩm v0.1 · 13/12/2026

**Mục tiêu** — Một người trình diễn có thể tạo đơn, in tem và theo dõi cuộc gọi trên laptop trong khi bưu tá thao tác bằng điện thoại. Dùng lại chính tem đó để kiểm chứng việc chuyển quyền và kết thúc liên lạc. Phân biệt rõ kết quả mô phỏng với kết quả thật.

**Đầu vào** — [Nghiên cứu VNPost](VNPost-Research.md) và [đặc tả vConnect staging](https://its-pnm-research.levisnickaster.chatgpt.site/#staging) v0.1. Đây là kế hoạch phát triển, chưa có kết nối hệ thống nội bộ VNPost. Các tên đường dẫn, giới hạn thời gian và dữ liệu dưới đây là đề xuất cho bản thử.

### 1. Ranh giới

| Chủ thể | Quyền và nhiệm vụ |
|---|---|
| Shop thử | Tạo, tra cứu, in lại và hủy đơn đủ điều kiện của mình. Chỉ xem mốc liên hệ tổng hợp. Không tự chọn số bưu tá hoặc thao tác điều phối. |
| Bưu tá A1, A2 | Xem đơn theo phân công. Xác nhận nhận việc, gọi, hẹn phát, xác nhận phát và bàn giao theo tuyến thử đã định sẵn. |
| Người nhận B | Dùng màn hình mô phỏng riêng trong bản diễn tập hoặc SIM thử trong staging. Không cần tài khoản shop. |
| Worker và D1 | Kiểm tra vai trò và quyền trên đơn, lưu vận đơn, các lần phân công, thông tin in tem trả về, sự kiện và kết quả cuối. Chuyển yêu cầu đến vConnect. |
| Đội vConnect staging | Sở hữu kho X, mã, binding, hạn và phiên. SBC kiểm tra quyền nối cuộc gọi, xử lý IVR, định danh, gửi kết quả cuối. |

Không xây Demo Control Center, giao diện cấu hình thương hiệu, kho số, API phân giải số đích, mô hình tính cước hay màn hình giám sát SIP. Không đưa số B vào Shipper App. Không kết nối vào dịch vụ thật của VNPost. Mỗi hãng có tên miền và mẫu giao diện riêng, ưu tiên hoàn thành VNPost.

### 2. Màn hình và hành vi

| Tuyến | Nội dung và điều kiện hoàn tất |
|---|---|
| / | Merchant Portal. Tổng số đơn theo trạng thái, COD mẫu, danh sách gần đây và nút Tạo đơn. Thống kê khớp dữ liệu đơn. |
| /orders/new | Tạo đơn trong nước, đơn lẻ. Shop mặc định, người nhận, kiện hàng, dịch vụ, hình thức gửi, chỉ dẫn phát, COD và dịch vụ cộng thêm. Gắn nhãn “Thử nghiệm” cho bảo vệ số. |
| /orders | Tìm theo mã hoặc người nhận, lọc ngày và trạng thái, trạng thái không có dữ liệu, mở chi tiết. |
| /orders/:id | Tóm tắt đơn, trạng thái bảo vệ, xem tem, in lại, hủy khi chưa phát. Hành trình chung có kết quả gọi. Không lộ lý do kỹ thuật hoặc số A, B trong timeline. |
| /orders/:id/print | Tem dọc 100 × 150 mm, tỷ lệ 100%, một trang, có chữ DEMO. Hiển thị mã đơn, người nhận mẫu, địa chỉ thử, COD, X, mã bốn số, Code 128 và QR. Cả hai mã chỉ chứa mã vận đơn. |
| /shipper | PWA. Đầu ca hiển thị tên bưu tá thử, số đơn, COD và danh sách được phân công. Thanh dưới gồm Đơn phát, Quét mã, Lịch sử. |
| /shipper/scan | Ưu tiên camera sau. Cho nhập mã khi từ chối quyền camera. Chặn quét lặp. Người ngoài tuyến không xem được nội dung đơn. |
| /shipper/orders/:id | Thông tin giao, COD, ghi chú, nút Gọi người nhận trong tầm ngón cái. Hẹn phát lại phải có thời gian. Phát thất bại cần lý do. Xác nhận lần cuối trước khi đóng đơn. |
| /receiver | Chỉ bản mô phỏng. Ghép với phiên thử của B, chờ cuộc gọi, tên minh họa, nghe, từ chối, gác máy. Không chạy trên staging thật. |

Mỗi trang có nhãn môi trường, màu vàng và xanh theo Vietnam Post, phông tiếng Việt. Không hiện tên ITS trên giao diện khách hàng. Không thu thông tin đăng nhập VNPost. Ở 360 px không cuộn ngang, vùng chạm chính từ 44 px. Danh sách desktop chuyển thành từng đơn trên di động. Không dùng menu giả hoặc nút chưa có tác dụng.

### 3. Dữ liệu và quy tắc

- VNP-001, shop thời trang mẫu, N. V. A., Cầu Giấy, Hà Nội, một áo khoác 650 g, COD 850.000 đồng. Tạo thêm đơn khác cho ca sai tuyến và giao lại. Mã 4827 chỉ áp dụng cho kịch bản mẫu. Trên staging dùng đúng mã vConnect trả về, kể cả số 0 ở đầu.
- Trường bắt buộc gồm người gửi, người nhận, địa chỉ hai đầu, số liên lạc hợp lệ ở staging, hàng hóa, khối lượng dương, dịch vụ và hình thức gửi. COD là số nguyên VND không âm. Giữ dữ liệu nhập khi lỗi. Không nhận giá trị số B từ URL. Địa chỉ và tên dùng dữ liệu giả trong buổi demo.
- Đơn có bảo vệ số chỉ cho in khi có đủ X, mã và ID từ vConnect hoặc phản hồi mẫu đã chọn. Lỗi cấp mã không được tự hạ xuống tem thường. In lại dùng cùng binding. Nếu tắt tùy chọn, chỉ cho xem tem đối chiếu với dữ liệu hư cấu trong mô phỏng. Ở staging bắt buộc bật bảo vệ số.
- Bản demo dùng phân công có sẵn theo tuyến thử. Sau khi tạo, hệ thống ghi mốc tiếp nhận mô phỏng và xếp đơn cho A1. A1 quét để xác nhận nhận việc. Quét không cấp quyền vượt tuyến. A1 có thể bàn giao cho A2 đã định trước trong kịch bản. Sau PATCH thành công, ứng dụng A1 mất quyền, A2 quét mở đơn. Không để shop gán bưu tá. Cần xác nhận thực tế ai thao tác bàn giao tại VNPost.
- Hẹn phát lại giữ đơn mở. Nếu cần gia hạn, chờ vConnect xác nhận trước hạn cũ. Nếu hết hạn, khóa nút gọi và báo cần xử lý, không tự tái tạo liên kết. Phát thất bại có thể hẹn lại hoặc kết thúc bằng hủy theo kịch bản. Hủy và phát thành công đều phải gửi revoke.

### 4. Luồng chính và đường dự phòng

~~~mermaid
sequenceDiagram
    participant M as Merchant
    participant W as Worker
    participant S as Bưu tá
    participant V as vConnect
    participant B as Khách
    M->>W: Tạo đơn bảo mật
    W->>V: POST bindings
    V-->>W: ID, X, mã, phiên bản
    W-->>M: Cho phép in tem
    S->>W: Quét đơn đã phân công
    W->>V: PATCH gán A1
    V-->>W: ACTIVE
    W-->>S: Bật nút gọi
    opt Có hỗ trợ phiên gọi
        S->>W: Yêu cầu gọi
        W->>V: POST sessions
        V-->>W: X và hạn phiên
        W-->>S: Mở trình gọi với X
    end
    S->>V: Gọi X, nhập mã nếu cần
    V->>B: Nối máy khi hợp lệ
    V-->>W: Webhook kết quả cuối
    M->>W: Đọc sự kiện mới
    W-->>M: Kết quả và thời lượng
    S->>W: Xác nhận đã phát
    W->>V: POST revoke
    V-->>W: REVOKED
~~~

Nếu staging chưa hỗ trợ phiên một lần, ưu tiên gọi X và nhập mã trên tem. Hiển thị mã trước khi mở trình gọi. Không báo kết nối chỉ vì đã mở tel:. Nếu đã yêu cầu phiên nhưng mất phản hồi, xác minh lại hoặc chờ hết phiên rồi mới dùng đường nhập mã. Không tự gọi khi phiên A + X còn mơ hồ.

### 5. Trạng thái và dữ liệu bền vững

| Sự kiện | Trạng thái đơn | Dữ liệu vConnect | Hiển thị |
|---|---|---|---|
| Đang tạo | CREATING | Chưa xác nhận | Chờ cấp mã, khóa in |
| Đã tạo | CREATED | PENDING | In được, chưa gọi |
| Tiếp nhận và phân tuyến | ASSIGNED | PENDING | Chờ bưu tá quét |
| Quét đúng và gán thành công | OUT_FOR_DELIVERY | ACTIVE | Đang phát, có thể gọi |
| Hẹn phát lại | RESCHEDULED | Theo phản hồi gần nhất | Hẹn giờ mới, chỉ gọi khi được phép |
| Bàn giao | ASSIGNED rồi OUT_FOR_DELIVERY khi A2 quét | ACTIVE với phiên bản mới | Không thay tem, không PATCH lặp nếu đã gán đúng |
| Đã phát hoặc hủy | DELIVERED hoặc CANCELLED | Chờ xác nhận rồi REVOKED | Khóa gọi ngay trong app, ghi riêng mốc thu hồi |
| Hết hạn | Không tự đổi nghiệp vụ | EXPIRED | Khóa gọi, giữ lịch sử |

D1 lưu users, orders, assignments, order_events, call_results và integration_requests. Dùng ID nội bộ riêng, external_id duy nhất trong môi trường, phiên bản phân công, tham chiếu binding_id và bản sao tối thiểu để in. Không có bảng kho X hay bộ phân giải A/X/B. Khóa duy nhất cho mỗi call_id, event_id và khóa gửi lại. Đồng bộ lần cuối theo phiên bản tăng dần. Không để phản hồi cũ ghi đè phân công mới.

Ghi ý định tích hợp trước khi gọi ra. Cùng một thao tác dùng lại khóa khi mất phản hồi. Khi giao dịch ngoài chưa rõ kết quả, hiển thị chờ đồng bộ, không tự xác nhận thành công. Nếu thu hồi chưa xác nhận, cảnh báo rằng đường gọi qua tem có thể còn hiệu lực. Đọc lại trạng thái và thử lại theo đặc tả. Không xóa dữ liệu thử trước khi kiểm tra các liên kết đã đóng.

### 6. Kết nối hai môi trường

**Mô phỏng** dùng bộ phản hồi cố định theo kịch bản, không sinh kho số hay tự viết logic SBC. Điện thoại và laptop chung một phiên demo. Bấm gọi sinh sự kiện mô phỏng để /receiver hiển thị. Nghe, gác, từ chối hoặc hết 30 giây tạo một kết quả mẫu. Không gọi mạng. Ca sai quyền chỉ minh họa phản hồi mẫu. Không dùng kết quả này để nghiệm thu SBC.

**Staging** chỉ Worker gọi vConnect. POST /v1/bindings, GET và PATCH /v1/bindings/{id}, POST /v1/bindings/{id}/revoke, tùy chọn POST /v1/bindings/{id}/sessions. Worker nhận POST /api/v1/webhooks/vconnect/calls. Bám theo đặc tả liên kết ở đầu tài liệu. Không tự chuyển qua mô phỏng nếu staging lỗi.

Chi tiết đơn đọc sự kiện mới theo con trỏ tăng dần mỗi 3 giây khi trang hiện, dừng khi ẩn, tải bù lúc mở lại. Mục tiêu hiển thị trong 5 giây sau khi Worker lưu callback khi mạng bình thường. Với đơn đóng, đọc thêm 3 phút rồi dừng và có nút làm mới. Kết quả muộn vẫn lưu theo cuộc gọi, không mở lại đơn. Chỉ hiển thị thời gian đàm thoại từ khi B nghe. Phân biệt chưa có kết quả với không nghe máy.

### 7. Nghiệm thu trước buổi trình diễn

| ID | Kiểm thử | Điều kiện đạt |
|---|---|---|
| M01 | Tạo đơn thiếu dữ liệu rồi sửa, bấm hai lần | Một đơn, một yêu cầu logic, lỗi rõ tại trường |
| M02 | In tem và in lại, thử mã 0027 | Một trang, quét được từ giấy, đủ bốn số, không thay mã |
| M03 | Kiểm tra QR, barcode, HTML in, JSON shipper, log và cache | Không có B. QR và barcode không mở quyền |
| M04 | Camera bị từ chối, quét lặp, thử tài khoản khác tuyến | Nhập tay được, phân công không lặp, từ chối sai quyền |
| M05 | Hai thiết bị gọi giả lập, nghe, từ chối và để hết giờ | Mỗi lần một kết quả, khớp màn hình người nhận |
| M06 | Bàn giao, phát lại, đóng đơn | Tem giữ nguyên, A1 mất nút gọi, quyền A2 đúng theo trạng thái |
| M07 | Mất mạng giữa chừng, webhook lặp, phản hồi sai phiên bản | Không báo thành công giả, không nhân đôi, không hồi sinh đơn |
| M08 | Kiểm tra iPhone Safari, Android Chrome và laptop | Đọc được, nút không bị che, quét và in có đường dự phòng |
| S01 | Chạy T01–T12 của tài liệu staging, ghi rõ T11 nếu chưa hỗ trợ | Lưu bằng chứng riêng, không suy ra kết quả thoại từ M01–M08 |

Điều kiện diễn tập gồm M01–M08 với dữ liệu giả. Muốn demo thật cần thử trên đúng SIM, trunk, số X và tên định danh đã duyệt. Nếu chưa đạt, giới thiệu rõ phiên mô phỏng. Không cam kết cước hoặc vùng phủ.

### 8. Thứ tự phát triển

1. Dựng Worker, D1 local, dữ liệu mẫu, tạo đơn, xem và in tem. Chạy M01–M03.
2. Thêm PWA, bàn giao, nhận cuộc gọi mô phỏng và timeline. Chạy M04–M08.
3. Kết nối staging qua lớp tích hợp riêng, đối chiếu API với đội thoại. Chạy S01 sau khi có môi trường.
4. Triển khai bản hạn chế truy cập tại vnpost.demo.smartcall.vn sau khi cấu hình tên miền và quyền triển khai. Giữ riêng môi trường mô phỏng và staging.
