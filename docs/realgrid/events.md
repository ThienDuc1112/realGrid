# Sự kiện

Trong /orders, onCurrentRowChanged theo dõi cả khi dùng phím, onCellClicked hỗ trợ mở ngay dòng đầu. Chuyển chỉ số provider sang orderId rồi cập nhật URL. Lấy dữ liệu chi tiết theo ID để tránh ghi đè khi người dùng chuyển đơn liên tục.

Trong /inventory, onCellEdited đánh dấu kết thúc editor, onRowStateChanged phản ánh thay đổi ở provider. Commit và ghi API là hai bước riêng. Các bài 107–120 minh hoạ sự kiện trên dữ liệu mẫu. Xem frontend/src/features/learning/actions.js. Dọn callback gắn ngoài grid trước khi destroy.
