# Nhóm và master-detail

Tại /orders, chọn Theo trạng thái, thu nhóm rồi mở lại. So sánh footer từng nhóm với tổng trang. Đổi sang Theo khách hàng để xem các dòng có tên giống nhau. Tên có thể trùng giữa các khách, ID đơn luôn dùng để xác định chi tiết.

[Column layout](https://docs.realgrid.com/en/guides/column/layout) tạo hai tầng tiêu đề từ các cột tiền và trạng thái. [Nhóm dòng](https://docs.realgrid.com/guides/row-group/row-grouping) đổi cách trình bày dữ liệu đã tải. Xem frontend/src/features/orders/grid/definitions.js.

Mở /orders/2, sửa số lượng trong grid chi tiết và theo dõi thành tiền. Mỗi grid có provider riêng. Chỉ số dòng trong provider chính ánh xạ sang orderId, URL và query key. Axios nhận AbortSignal để tránh tải thừa khi đổi đơn. Khi lưu thành công, cập nhật chi tiết và truy vấn lại danh sách để tính lại tổng nhóm. Đơn đã hoàn tất hoặc bị huỷ chỉ xem được.
