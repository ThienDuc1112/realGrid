# 07 · Advanced Grid Playground

Sau 06, xây /playground theo [mục 7](requirements.md). Dùng chung cấu hình đã xác minh với bài học.

- [x] **07.1 Khung.** Bên trái là controls, giữa là RealGrid thật, bên phải là mã và giải thích. Màn hình hẹp chuyển panel thành tab hoặc drawer. Dùng bản sao dữ liệu mẫu, không ghi thay đổi thử nghiệm vào nghiệp vụ.
- [x] **07.2 Điều khiển cơ bản.** Bật/tắt sorting, filtering, editing, CheckBar, StateBar, RowIndicator, validation. Thay selection mode, row height, theme, column width, visibility và alignment.
- [x] **07.3 Điều khiển nâng cao.** Đổi format boolean, date và number, đổi nhóm dòng, mở/đóng tất cả nhóm. Nêu điều kiện sử dụng và vô hiệu hoá thao tác không hợp lệ.
- [x] **07.4 Đồng bộ.** Mỗi control thay đổi cấu hình đã validate, cập nhật instance tại chỗ, hiện đoạn mã tương ứng và giải thích ngay. Nếu áp dụng lỗi, khôi phục giá trị trước và hiển thị lý do. Không thực thi mã nhập tự do.
- [x] **07.5 Lưu và chia sẻ.** Reset, copy code, nạp preset, lưu local có version và Zod khi đọc lại. Không lưu key, instance hoặc dữ liệu khách hàng. Liên kết về bài học và cập nhật coverage.

## Nghiệm thu

Playwright kiểm tra từng control với hành vi và mã hiển thị, thử phối hợp grouping, editing và filter. Reload cấu hình đã lưu, thử dữ liệu local hỏng rồi reset. Kiểm tra copy chạy được và thay tuỳ chọn liên tục không tạo thêm grid.
