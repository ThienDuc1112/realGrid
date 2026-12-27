# 04 · Sales Orders và Order Details

Sau 03, dùng [mục 5, module 3–4](requirements.md) cho /orders và /orders/:id. Liên kết bài 37–41, 94–106, 121–122.

- [x] **04.1 API.** CRUD orders và order items, lọc trạng thái, tìm khách hàng, trả chi tiết theo orderId. Lưu đơn cùng các dòng trong transaction. Tính totalAmount từ số lượng × đơn giá, finalAmount từ tổng trừ chiết khấu cộng thuế. Ghi rõ đơn vị, quy tắc làm tròn và chuyển trạng thái. Test lại tổng trên server khi payload sai.
- [x] **04.2 Danh sách.** Tạo, sửa, xem, đổi trạng thái. Dùng column groups, header nhiều tầng, merge nếu hỗ trợ, định dạng tiền và style theo trạng thái. Cho nhóm dòng theo khách hoặc trạng thái, indicator, mở/đóng, sort, filter, group summary, group footer và footer toàn bảng. Ghi phạm vi tổng, tránh cộng trang hiện tại thành tổng toàn bộ.
- [x] **04.3 Master-detail.** Hai GridView và hai provider độc lập. Khởi tạo theo URL, đồng bộ lựa chọn bằng orderId, tải items theo query key chứa ID. Huỷ hoặc bỏ qua phản hồi cũ. Xử lý mở link trực tiếp, back/forward, đơn trống, 404 và lỗi tải.
- [x] **04.4 Sửa chi tiết.** Tái sử dụng quy trình lưu phase 03. Tính lại tổng khi sửa, xác nhận khi đổi đơn còn dirty, cập nhật cả hai grid sau khi lưu. Gỡ sự kiện và giải phóng cả hai instance khi rời trang.

## Nghiệm thu

Chọn A rồi B trong khi A tải chậm, chỉ thấy dòng của B. Thử sửa số lượng, lưu, reload và đối chiếu tổng chi tiết, master và nhóm với dữ liệu API. Kiểm tra đổi trạng thái làm đơn chuyển đúng nhóm.
