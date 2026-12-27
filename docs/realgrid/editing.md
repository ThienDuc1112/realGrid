# Chỉnh sửa kho

Mở /inventory. Nhấp đúp cột Tồn, đổi số và di chuyển ô. Xem trạng thái Sửa tăng. Nếu reload mà chưa chọn Lưu thay đổi, số liệu chưa ghi vào H2. Thử [Undo và Redo](https://docs.realgrid.com/guides/editing/undo), sau đó Huỷ thay đổi để [rollback](https://docs.realgrid.com/guides/data-manager/data-rollback) về savePoint.

Cột Kho dùng [dropdown](https://docs.realgrid.com/en/guides/editor/dropdown-editor) để tách ID và tên hiển thị. Thử giảm số tồn dưới số giữ chỗ. Khả dụng sẽ âm và hệ thống từ chối lưu. Dữ liệu chỉnh thử ngày và cờ xác nhận nằm trong grid riêng.

Xem frontend/src/features/inventory/schemas/stock.js. getAllStateRows trả chỉ số trong provider theo [trạng thái](https://docs.realgrid.com/en/guides/editing/row-states). Gửi dòng created và updated kèm ID khi có, chỉ gửi ID của dòng deleted. Dòng thêm rồi xoá không tham gia lô. Server từ chối cả lô nếu trùng cặp kho và sản phẩm. Khi lỗi, bản sửa vẫn còn để chỉnh lại. Số dòng trong lỗi là vị trí trong provider trước sắp xếp.
