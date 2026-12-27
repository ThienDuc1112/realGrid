# 09 · Chất lượng và bàn giao

Sau 08, đối chiếu [mục 14–19](requirements.md). Chạy lại test đã tích luỹ từ từng phase.

- [x] **09.1 Backend.** JUnit 5, Spring Boot Test và MockMvc trên database tách biệt. Kiểm tra CRUD đủ 10 tài nguyên mục 9, validation, lỗi chuẩn, phân trang, sort, filter, search, bulk rollback, tổng đơn, dữ liệu liên kết và restart seed.
- [x] **09.2 Frontend.** Vitest và React Testing Library cho schema, mapper, formatter, form, query invalidation, selection, dirty state và lifecycle. Playwright với RealGrid thật cho khởi tạo, cleanup, tải dữ liệu, chỉnh sửa, lưu, master-detail, import/export, lesson, playground và coverage.
- [ ] **09.3 UX.** Duyệt mọi route từ sidebar và bằng URL trực tiếp. Thử bàn phím, focus, độ tương phản, sáng/tối, màn hình hẹp, loading, rỗng, mất mạng, retry, xác nhận xoá và lỗi license. Sửa lỗi, dọn mã thừa, build lại.
- [ ] **09.4 Tài liệu.** Hoàn thiện danh sách bên dưới. Đối chiếu từng ví dụ với code thật. Thử chạy theo README từ môi trường sạch, không xoá database đang dùng.
- [ ] **09.5 Bàn giao.** Rà từng đầu ra mục 18, 140 bài và các bài bổ sung. Kiểm tra liên kết, số liệu hiệu năng và bằng chứng Verified. Liệt kê lỗi còn mở, giới hạn edition, kiểm thử bị chặn và cách tái hiện.

## Danh sách tài liệu phải có

- README.md hướng dẫn phiên bản, cài đặt, cấu hình license, H2, seed/reset, chạy frontend/backend, test và build.
- docs/architecture/ gồm frontend.md, backend.md và database.md, giải thích quyết định, ERD và cách thêm module.
- docs/api/ mô tả endpoint, DTO, lỗi, phân trang và lưu lô.
- docs/realgrid/ gồm fundamentals.md, fields-columns.md, data-provider.md, events.md, editing.md, grouping.md và performance.md, kèm quy trình thêm grid.
- docs/learning/ gồm roadmap.md, exercises.md và coverage.md, hướng dẫn thêm bài và cập nhật ma trận bằng tiếng Việt.

## Nghiệm thu

Một người mới có thể chạy local, thấy seed, sửa và tải lại dữ liệu, mở bài học, thử Playground và tái hiện phép đo. Ghi lệnh cùng kết quả test và build vào nhật ký. Mục thiếu bằng chứng vẫn để mở.
