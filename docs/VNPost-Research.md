# VNPost • Nghiên cứu nghiệp vụ cho buổi demo PNM

13/12/2026 · Tài liệu chuẩn bị nội bộ · Đối chiếu nguồn công khai

## Điều cần chứng minh

Một bưu gửi được bàn giao giữa hai người. Cùng một tem, cùng mã liên lạc, ai còn gọi được cho khách sau khi đổi tuyến? Khi phát xong, chuyện gì xảy ra nếu dùng lại tem đó? Người xử lý khiếu nại có thể đối chiếu lần gọi với lần phân công nào?

VNPost đã mô tả cơ chế che thông tin trên hệ thống và đường gọi từ ứng dụng. Một thử nghiệm định danh tại Hà Nội cũng đã được công bố. Vì vậy, hãy mở bằng tình huống trên và đề nghị VNPost so sánh với cơ chế hiện hành. Chưa có căn cứ nói VNPost thiếu các năng lực này hoặc đang in số thật trên mọi tem.

## Từ nguồn công khai đến quyết định sản phẩm

| Bằng chứng | Áp dụng vào demo | Giới hạn kết luận |
|---|---|---|
| Hướng dẫn web ngày 21/05/2025 [1] cho phép mở tạo đơn từ thanh công cụ hoặc menu trái. Đơn nội địa có các lựa chọn lẻ, lô, Excel, nhiều điểm nhận. | Một nút Tạo đơn ở đầu trang, menu trái và luồng đơn lẻ trong nước. Dùng nút cuối “Tạo đơn”. | Chưa xác minh giao diện sau đăng nhập hiện tại. Không dựng các mục không hoạt động. |
| Hướng dẫn web [1] mô tả người gửi, người nhận, khối lượng, loại hàng, hàng dễ vỡ, dịch vụ, cách gửi và chỉ dẫn phát. Hướng dẫn app 02/06/2025 [2] có người gửi mặc định và nút “Đặt đơn”. | Dùng thứ tự trên web, điền sẵn shop mẫu. Đặt lựa chọn bảo vệ số trong dịch vụ cộng thêm với nhãn thử nghiệm. | Chưa có bằng chứng tùy chọn PNM đang được VNPost bán hay có mức phí riêng. |
| Mục hỗ trợ [3] mô tả tra cứu đơn theo mã, người nhận, thời gian, trạng thái và dịch vụ. | Sau khi in, mở đúng chi tiết đơn, tìm lại bằng mã. Tập trung vào hành trình. | Cột kết quả cuộc gọi là đề xuất mới trong bản mô phỏng. |
| Tài liệu DingDong [4] mô tả mỗi bưu tá có tài khoản, nhận việc qua PackNSend, xem đơn được giao, thu COD và liên hệ khách ngay trên đơn. Nguồn [5] mô tả vai trò điều phối của P&S. | Dùng hai tài khoản thử đã phân tuyến. Quét mở đơn đúng tuyến, nút gọi trong chi tiết. Hệ thống mô phỏng bàn giao theo dữ liệu được cấp sẵn. | Quét tem để xác nhận nhận việc là quy ước demo. Không suy ra quét mã được tự nhận đơn ở VNPost. Chưa tích hợp P&S hoặc DingDong. |
| VNPost mô tả ẩn số trên hệ thống, sử dụng ứng dụng ở khâu phát và giới hạn quyền [1,6]. | Kiểm chứng thực tế trên tem, QR, app bưu tá, lịch sử máy gọi và nhật ký được phép xem. | Các nguồn không xác định đầy đủ dữ liệu xuất hiện trên từng loại tem hoặc từng máy, cũng không công bố cách định tuyến thoại. |
| VietNamNet [7] ghi nhận thử nghiệm hiển thị VietNamPost ở Hà Nội qua DingDong và PacknSend. | Gọi ngay trong đơn là đường trình diễn ưu tiên khi có phiên gọi. Gọi X rồi nhập mã là đường thay thế cần kiểm thử độc lập. | Không suy ra phủ toàn quốc, hỗ trợ mọi mạng, hay quyền dùng brandname trong staging. |

## Những điểm cần xác nhận tại buổi làm việc

| Hỏi ai | Câu hỏi | Quyết định phụ thuộc |
|---|---|---|
| Vận hành bưu cục | Cho xem một tem đã che dữ liệu và một lần in lại. Shop, sàn hay bưu cục tạo bản in cuối? Mã vạch đang dùng chuẩn nào? | Nơi chèn X và mã. Nếu tem không cần trường liên lạc, ưu tiên gọi từ app, giữ nguyên tem. |
| Điều phối phát | Sự kiện nào xác nhận bưu tá đã nhận việc? Ai có quyền bàn giao và xử lý hẹn phát lại? | Thời điểm gán, đổi, gia hạn và thu hồi quyền. |
| CNTT và thoại | Luồng gọi hiện tại là gọi qua tổng đài, quay số trực tiếp hay gọi lại hai đầu? Nhật ký máy hiện gì? Phạm vi định danh hiện nay? | Chọn cách kết nối thử, xác định điểm mang lại lợi ích thêm và chỉ số so sánh. |
| Chăm sóc khách hàng | Ai được xem lý do gọi thất bại? Sau phát, khách gọi lại qua kênh nào? | Giới hạn dữ liệu cho người gửi, thời gian hỗ trợ, quy tắc chuyển sang tổng đài. |
| Kinh doanh | Đang tính chi phí trên đơn hay phút thoại? Có nhóm đơn tương đồng làm đối chứng? | So sánh chi phí và hiệu quả. Chưa giả định miễn phí chặng cuối. |

## Cách đánh giá trong thử nghiệm

Chọn hai nhóm đơn tương đồng theo tuyến, giờ và loại dịch vụ. So sánh với cách gọi đang vận hành. Tỷ lệ nghe máy tính theo cuộc khách trả lời trên số lần thực sự gọi đến khách, loại các yêu cầu bị chặn trước khi gọi. Tỷ lệ phát lần đầu tính theo số đơn phát thành công lần đầu trên số đơn có lần phát đầu. Chi phí mỗi đơn gồm chi phí thoại thực trả và phí dịch vụ có thỏa thuận chia cho số đơn trong nhóm. Ghi riêng số lần gọi sai người, số lần bưu tá cũ gọi được và số lần mã cũ nối máy. Bất kỳ ca nào trong ba nhóm này đều cần điều tra trước khi mở rộng.

## Nguồn đã đối chiếu

1. [Vietnam Post, hướng dẫn tạo đơn trên website](https://vnpost.vn/vi/thong-tin-huu-ich-kien-thuc-kinh-doanh/tao-don-tren-website-my-vietnam-post-nhanh-chong-an-toan-thuan-loi)
2. [Vietnam Post, My VietnamPost Plus và bảo mật](https://vietnampost.vn/vi/thong-tin-huu-ich-kien-thuc-kinh-doanh/nang-cap-ung-dung-my-vietnampost-plus-tang-cuong-bao-mat-thong-tin)
3. [Vietnam Post, hướng dẫn tra cứu đơn](https://vietnampost.vn/vi/ho-tro)
4. [Vietnam Post, mô tả ứng dụng DingDong](https://pns-update.vnpost.vn/)
5. [Vietnam Post, hệ thống quản lý công đoạn phát](https://vnpost.vn/vi/hoat-dong-nganh/vietnam-post-nang-cap-he-thong-phan-mem-quan-li-cong-doan-phat-buu-gui-danh-cho-buu-ta)
6. [Vietnam Post, rủi ro giả mạo giao hàng và biện pháp bảo vệ](https://vnpost.vn/vi/hoat-dong-nganh/giao-hang-gia-mao-lua-dao-that-canh-bao-tu-nhung-don-hang-chua-giao)
7. [VietNamNet, thử nghiệm định danh cuộc gọi bưu tá tại Hà Nội](https://vietnamnet.vn/dinh-danh-cuoc-goi-cua-luc-luong-buu-ta-vietnam-post-tai-ha-noi-2255253.html)
