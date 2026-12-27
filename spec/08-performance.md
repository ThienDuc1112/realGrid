# 08 · Large Data Grid

Sau 07, dùng LARGE từ 01.5 cho /performance theo [mục 5, module 8](requirements.md). Kiểm tra count thực tế ≥ 100.000 trước khi đo.

- [x] **08.1 Server.** Tạo truy vấn phân trang, lọc và sort thực sự trong backend. Kiểm tra index, giới hạn size, thứ tự ổn định với ID phụ, count sau filter và trang cuối. Không giả định grid tự gửi truy vấn.
- [x] **08.2 Các chế độ.** So sánh tải toàn bộ theo lô vào provider local, phân trang local, phân trang server và lazy/incremental loading. Xác minh virtualized rendering trên phiên bản cài đặt. Dùng cùng dataset, cột, kích thước và điều kiện lọc. Chống phản hồi cũ, trùng dòng, reset khi đổi filter.
- [x] **08.3 Đo.** Ghi thời gian từ mở trang đến thấy dữ liệu, khởi tạo grid, cập nhật đến lần vẽ mới và thời gian API. Phân biệt tổng bản ghi, số đã nạp và số thực sự render. Nếu runtime không cho đo trực tiếp, ghi giới hạn và phương pháp ước tính riêng. Ghi máy, trình duyệt, bản build, page size, cache, số lần chạy và trung vị.
- [x] **08.4 Tối ưu.** So sánh trước/sau thay đổi từng yếu tố như cập nhật dòng thay đổi, giảm redraw, ổn định props, dọn listener và provider. Đo bộ nhớ sau nhiều lần vào/ra trang. Lưu số liệu thật vào màn hình so sánh và docs/realgrid/performance.md.
- [x] **08.5 Học tập.** Hoàn thiện bài 92–93, 133–139 cùng các bài đang phụ thuộc kết quả đo. Đồng bộ tracker và hướng dẫn tự tái hiện.

## Nghiệm thu

So ID, thứ tự, tổng và trang cuối giữa local và server trên cùng bộ lọc. Thử cuộn nhanh, đổi sort giữa lúc tải, lỗi API và retry. Lặp phép đo trên build production, ghi rõ giới hạn thay vì đặt kết quả giả định.
