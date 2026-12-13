# Diễn tập VNPost • 8 phút

Chuẩn bị laptop có Merchant Portal, hai máy bưu tá A1, A2, máy B và tem in dự phòng. Có thể dùng hai phiên trình duyệt riêng cho A1, A2 khi diễn tập. Thử nghiệm thoại thật cần SIM riêng. Đặt máy chiếu ở trang đơn hàng, tránh chiếu số khách khi nhập. Chuẩn bị trước hai đơn mẫu khác mã và một phiên người nhận. Chọn môi trường trước khi vào phòng.

**Mở đầu** — “Nếu chuyển đơn này cho một bưu tá khác, làm sao giữ nguyên tem và bảo đảm chỉ người đang phụ trách có thể gọi? Sau khi giao xong, mình sẽ thử lại chính mã đó.”

| Phút | Thao tác | Mời khách kiểm chứng |
|---|---|---|
| 0–1 | Mở đơn nội địa, chọn dịch vụ bảo vệ số thử nghiệm. | Các trường nghiệp vụ quen thuộc. |
| 1–2 | In tem và đọc mã vạch. | Mã đơn đúng, không có số thật trong mã. |
| 2–3 | A1 quét, xác nhận nhận việc. | Laptop hiện mốc quét. A2 chưa được mở đơn. |
| 3–4 | A1 gọi. B nghe rồi gác. | Chỉ sau kết quả cuối mới có thời lượng. Phân biệt tên minh họa với hiển thị thật. |
| 4–6 | Bàn giao cho A2. Dùng lại tem cũ. | A1 mất nút gọi. Nếu live, A1 tự quay X và nhập mã để kiểm tra SBC từ chối. A2 gọi được. |
| 6–7 | A2 báo phát thành công và đợi xác nhận thu hồi. | Máy B không đổ chuông khi thử lại mã đã thu hồi trên staging. |
| 7–8 | Xem lịch sử và trao đổi. | Đề nghị VNPost mô tả luồng tương ứng hiện có, chọn tuyến và tiêu chí thử. |

**Phương án dự phòng** — Camera lỗi thì nhập mã đơn. Máy in lỗi thì mở đúng đơn của tem đã in dự phòng. Nếu chưa có phiên một chạm, gọi X rồi nhập mã. Nếu staging lỗi, công bố chuyển sang diễn tập, dùng link môi trường mô phỏng riêng và đơn giả. Khi chưa có xác nhận revoke, không nói quyền đã bị khóa. Không dùng kết quả giao diện thay bằng chứng từ SBC.

**Sau buổi thử** — Đối chiếu đơn chưa đóng, xác nhận thu hồi trước khi dọn dữ liệu. Ghi lại phạm vi mạng đã thử, kết quả thực tế và đầu mối xử lý.

| Ca | Môi trường | Mã đơn | ID cuộc gọi | Mong đợi | Quan sát | Kết luận |
|---|---|---|---|---|---|---|
| T05 | Staging | … | … | A1 bị chặn, A2 kết nối | … | Chưa chạy |
| T08 | Staging | … | … | Không nối sau thu hồi | … | Chưa chạy |
