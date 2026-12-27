# 06 · Learning Center và Coverage

Sau 05, tập hợp các ví dụ đã chạy thành /learn và /coverage. Dùng [danh mục 140 bài](curriculum.md) và [mục 6, 12, 13](requirements.md). Mỗi bài là một đầu việc riêng.

- [x] **06.1 Ma trận.** Tiếp tục bảng lập từ 01.1, so từng nhóm với [tài liệu chính thức](https://docs.realgrid.com/). Một nguồn dữ liệu cho trang học, tracker và báo cáo. Lưu ID, tên, category, difficulty, chủ đề và URL tài liệu, API, version, edition, lesson, demo route, module, trạng thái implementation/test/learning/verification và bằng chứng. Ghi các khoảng trống, bổ sung ID sau 140, không đổi số cũ.
- [x] **06.2 Khung bài.** Tạo mục lục 10 cấp, link trực tiếp từng bài và điều hướng trước/sau. Demo có dữ liệu, controls, reset và kết quả mong đợi. Explanation nêu khái niệm, lý do, khi dùng, cách chạy và ví dụ nghiệp vụ. Source Code hiển thị mã thực tế có nút copy gồm fields, columns, options, events và React. Exercises có bài thực hành và cách tự kiểm. Common Mistakes có lỗi thường gặp và cách sửa.
- [x] **06.3 Nội dung.** Làm theo từng level, mỗi lần hoàn thiện một bài rồi thử lại ví dụ. Level 1–2 dùng products và employees, 3–5 dùng inventory, orders và products, 6–7 dùng customers và truy vấn server, 8 dùng finance, 9 dùng nhật ký event, 10 dùng các module nâng cao. Phân biệt bài trùng tên bằng mục tiêu khác nhau. Bài 50 thử Y/N, đảo mapping, checkbox và null. Dùng tiếng Việt, giữ tên API tiếng Anh.
- [x] **06.4 Tracker.** Dùng RealGrid với search, lọc category, chỉ báo tiến độ và báo cáo thiếu. Dùng thang trạng thái ở [lộ trình](README.md) cho từng khía cạnh. Tỷ lệ hoàn tất chung bằng số tính năng Verified đầy đủ chia tổng tính năng trong ma trận, kể cả mục bị chặn. Khi chưa có dữ liệu hiển thị chưa xác định.
- [x] **06.5 Kiểm tra.** Tự động phát hiện ID trùng, route hỏng, thiếu tab hoặc thiếu bằng chứng. Kiểm tra demo bằng Playwright và chạy mã đã copy trong môi trường mẫu. Cập nhật docs/learning/.

## Nghiệm thu

Đủ 140 ID và danh sách bổ sung sau đối chiếu. Có thể đi từ nghiệp vụ sang bài, mở demo và truy ngược tài liệu. Kiểm tra tỷ lệ khi một test thất bại. Chuyển các demo phụ thuộc 07–08 sang danh sách mở kèm ID, giữ trạng thái thật cho tới khi chạy được.
