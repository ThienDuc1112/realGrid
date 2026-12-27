# 03 · Inventory Management

Sau 02, xây /inventory theo [mục 5, module 2](requirements.md). Dùng cho bài 33–36, 57–72, 112–116.

- [x] **03.1 Dữ liệu.** CRUD /api/inventory và endpoint lưu lô trong một transaction. Tra cứu kho và sản phẩm theo ID. Ràng buộc quantity ≥ reservedQuantity ≥ 0, reorderLevel ≥ 0, availableQuantity = quantity − reservedQuantity. Server tính lại tồn, lastUpdated và đồng bộ tổng sản phẩm.
- [x] **03.2 Editor.** Chọn kho bằng dropdown, sửa location bằng text, số lượng bằng number. Khoá ID, trường tính toán và thời điểm server. Minh hoạ date và boolean trong tình huống điều chỉnh thử có ngày hiệu lực và cờ xác nhận. Giới hạn editor, validate ô và dòng, hiển thị lỗi tại dòng và tô màu tồn thấp theo giá trị hiện tại.
- [x] **03.3 Thay đổi cục bộ.** Thử thêm, sửa, xoá, undo, redo, rollback và cancel. Bảng trạng thái giải thích editor commit đưa giá trị vào provider, lưu API mới ghi H2. Tính dirty từ provider, giữ ID xoá, bỏ dòng mới thêm rồi xoá. Cảnh báo khi rời trang hoặc refetch có nguy cơ mất bản sửa.
- [x] **03.4 Lưu.** Kết thúc editor đang mở, kiểm tra cả lô, gửi riêng dòng thêm/sửa/xoá. Ánh xạ lỗi bằng ID hoặc khoá tạm. Khi thành công nhận ID mới, cập nhật mốc dữ liệu gốc, xoá trạng thái thay đổi và làm mới query liên quan. Khi lỗi giữ bản sửa để thử lại.

## Nghiệm thu

Test sửa ô cuối rồi bấm lưu ngay, undo/redo, huỷ và reload. Cho một dòng sai trong lô, xác nhận H2 không đổi cả lô. Mô phỏng mất kết nối, sửa lỗi rồi lưu lại, kiểm tra không nhân bản và tồn còn đúng ở /products.
