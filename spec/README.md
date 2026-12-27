# Lộ trình triển khai

Đọc [agent.md](../agent.md) trước khi làm. [Bản gốc](requirements.md) giữ đầy đủ các trường dữ liệu, tính năng và ràng buộc. [Danh mục bài học](curriculum.md) liên kết các phase qua ID cố định.

| Phase | Phụ thuộc | Kết quả cần bàn giao | Trạng thái |
| --- | --- | --- | --- |
| [01 · Nền tảng](01-foundation.md) | Không | Hai ứng dụng local, schema, seed, grid đầu tiên | Tested |
| [02 · Sản phẩm](02-products.md) | 01 | CRUD, cột, định dạng, chọn và xuất | Tested |
| [03 · Kho](03-inventory.md) | 02 | Chỉnh sửa nhiều dòng và lưu giao dịch | Tested |
| [04 · Đơn hàng](04-orders.md) | 03 | Grouping và master-detail | Tested |
| [05 · Nghiệp vụ mở rộng](05-enterprise.md) | 04 | Nhân viên, khách hàng, tài chính, dashboard | Tested |
| [06 · Học tập](06-learning.md) | 02–05 | Learning Center và coverage | Tested |
| [07 · Playground](07-playground.md) | 06 | Cấu hình trực tiếp, mã và giải thích | Tested |
| [08 · Hiệu năng](08-performance.md) | 01, 06, 07 | Đo trên 100.000+ bản ghi và hoàn thiện bài nâng cao | Tested |
| [09 · Chất lượng](09-quality.md) | 01–08 | Kiểm thử hồi quy, tài liệu và chạy sạch | In Progress |

## Cách bàn giao

Mỗi checkbox là một phần việc có thể giao riêng. Ví dụ yêu cầu “Triển khai 01.1 theo agent.md rồi chạy kiểm thử và cập nhật nhật ký”. Với yêu cầu làm cả phase, tiếp tục đến hết các mục khả thi của phase đó.

Theo dõi tiến độ bằng Not Started → In Progress → Implemented → Tested → Verified. Implemented cần luồng chạy thật, Tested cần kết quả test đạt, Verified cần đối chiếu tiêu chí, tài liệu và hành vi thực tế. Ghi trở ngại riêng. Bài học phụ thuộc phase sau vẫn mở dù khung Learning Center đã chạy.

## Nhật ký

Ngày 26/12/2026
- 01.1–01.3 · Đã kiểm tra môi trường, npm view, khai báo package và ERD trong docs/architecture. mvn verify (chưa có test) và npm run build đạt. Tiếp theo 01.4.
- 01.4–01.5 · DatabaseTest đạt trên SMALL. Chạy JAR non-web hai lần với H2 file target/checklab, H2 Shell đếm đủ 11 bảng theo mốc LARGE cả hai lần, 0 đơn lệch tiền. Xem README về reset. Tiếp theo 01.6.
- 01.6 · mvn -ntp -B verify đạt 5/5 gồm CRUD ba danh mục, lỗi 400/404/409, truy vấn sản phẩm và database. Tiếp theo 01.7.
- 01.7 · npm run build đạt, cảnh báo bundle lớn. Playwright đạt luồng API, retry, filter, phân trang, theme và mobile. 01.8 còn mở do thiếu license. npm test đạt 1 test StrictMode dùng mock. npm run e2e đạt 1, bỏ qua 1 cần license. Tiếp theo 02.1 độc lập.
- 02.1 · mvn verify đạt 6/6. Test CRUD và xoá lô có rollback. Tiếp tục phần form độc lập của 02.4, giữ 02.2–02.3 mở.
- 02.4 (một phần) · Form thêm, sửa và xác nhận xoá đơn theo SKU đầu trang. mvn verify 6/6, npm test 1/1 mock, npm run build đạt có cảnh báo kích thước chunk, npm run e2e trên Chrome 2 đạt, 1 bỏ qua vì thiếu key. Còn 01.8, 02.2, chọn dòng và xoá hàng loạt trên grid, xuất Excel. Xem README và docs/api/catalog.md.
- 01.8 và 02.2–02.4 · Đã chuẩn hoá chuỗi cấu hình license tại runtime, giữ nguyên file môi trường. Chrome 4/4 đạt với RealGrid 2.10.3, gồm resize, refetch, tháo grid, chọn sau sort, kiểm tra XML trong XLSX và xoá theo ID. 03.1 · mvn verify đạt 7/7 gồm rollback kho. Tiếp tục 03.2.
- 03.2–03.4 · npm run e2e -- inventory đạt 2/2 với license. Đã thử undo/redo, rollback, điều hướng khi dirty, thêm rồi xoá, lưu editor đang mở, sai số lượng, mất kết nối và thử lại, kiểm tra tồn ở sản phẩm. Tiếp theo 04.1.
- 04.1–04.4 · mvn verify 8/8, npm run e2e -- orders 2/2, kiểm tra tổng và chuyển đơn khi API chậm. npm test 2/2 và Vite build đạt, cảnh báo chunk lớn. Xem docs/api/orders.md. Tiếp tục 05.1.
- 05.1–05.5 · mvn verify 12/12, Playwright 11/11. Nhập XLSX bằng JSZip và DOMParser, in tổng hợp trang bằng trình duyệt, chưa kiểm tra máy in. Dán clipboard chỉ áp dụng cho email qua form xác nhận. Tiếp tục 06.1.
- 06–08 · 141 mục gồm TreeView bổ sung, 5 tab mỗi bài. npm test biên dịch toàn bộ 141 module mã nguồn. Playwright đã mở 141 demo, kiểm tra Playground lưu và reset. Đang kiểm tra sâu giá trị sau từng thao tác. Đã đo 100.000 giao dịch trên bản production, xem docs/realgrid/performance.md.
- 08.4 · Playwright production trên LARGE đạt. Đối chứng 100 ô, kiểm tra số ID, page cuối, lọc và đo heap sau 12 lần rời trang. Xem docs/realgrid/performance.md. 09.3 · Đã mở 12 route từ sidebar và lặp với giao diện tối 390 px. Không phát hiện tràn ngang toàn trang.
- 06.5 · npm run e2e đạt 16/16 trên Chrome với license. Đã chạy ví dụ sao chép từ bài 66 trong ứng dụng Vite riêng không dùng shell. Sửa bố cục bài 123 để cột USD xuất hiện, kiểm tra 1.250.000 ₫ tương ứng 50 USD theo tỷ lệ mẫu. Bài 50 minh hoạ null chuyển thành false trong trường boolean.
- 09.2 · npm test đạt 9/9. Kiểm tra schema, ánh xạ ID và trạng thái sửa, cấu hình định dạng, vòng đời StrictMode, form và invalidation sau lưu. Playwright chạy API trên H2 độc lập, thử mất kết nối, retry, xác nhận xoá, nhập xuất và master-detail.
- 09.3–09.4 · Cài lại từ package-lock bằng npm ci --offline --no-audit --no-fund trong thư mục trống backend/target/ui-clean, npm run build đạt. Không sao chép .env hoặc H2. Preview /products không license hiển thị hướng dẫn cấu hình, không có .rg-root. Tab từ ô tìm kiếm chuyển tới button. Tương phản tiêu đề h1 trang sản phẩm đạt 14,28:1 sáng và 16,12:1 tối. Đây là kiểm tra mẫu. 41 liên kết nội bộ trong 31 file Markdown có đích tồn tại.
- 09.2 · Trước khi thêm bảng thực hành, npm run e2e đạt 17/17, gồm 104 kiểm tra bổ sung trong learning.spec.js và 37 trong events.spec.js. Kiểm tra kéo chọn bài 78 ổn định sau khi chuyển nhật ký xuống dưới grid.
- Mở rộng theo yêu cầu review · Thêm nhóm Bảng thực hành, 7 route và 8 bảng. Xem [hướng dẫn](../docs/learning/workshops.md). Chrome chạy riêng workshops.spec.js trên Vite test với license thật đạt 1/1, gồm desktop, giao diện tối 390 px và kiểm tra hành vi từng trang. Trên Vite dev 5173, mở cả 7 liên kết từ bài học và đặt lại không có pageerror. npm run build đạt, còn cảnh báo chunk lớn. Không chạy lại nhóm hiệu năng khi mở rộng. Chưa chạy lại toàn bộ suite sau khi tăng số trang sidebar lên 19.
- 26/12/2026 · Mở rộng 12 trang theo đề xuất, tổng 19 trang thực hành và 21 bảng. Xem [hướng dẫn](../docs/learning/workshops.md). Vite dev 5173 mở 12 trang mới qua liên kết bài học và đặt lại thành công. Tách onRowUpdated khi edit khỏi onValueChanged khi dùng setValue. So sánh giá trị theo tên trường trong onValidateRow. RealGrid2 2.10.3 trên Chrome, npm run e2e -- advanced.spec.js workshops.spec.js đạt 13/13 trên H2 biệt lập, gồm chế độ tối 390 px. npm test đạt 9/9, npm run build đạt với cảnh báo chunk lớn. Không chạy lại toàn bộ ứng dụng hoặc kiểm thử hiệu năng. Không thay backend.
- [x] 27/12/2026 · Tách thư mục theo trang React, giữ URL và API. Xem [cấu trúc frontend](../docs/architecture/frontend.md). npm test đạt 9/9, npm run build thành công với cảnh báo chunk lớn và chú thích Zod. npm run e2e -- enterprise.spec.js navigation.spec.js learning.spec.js workshops.spec.js advanced.spec.js performance.spec.js source.spec.js events.spec.js đạt 21/21 trên Chrome, gồm xuất Excel hai khách hàng đã đánh dấu. Chưa chạy lại các suite khác. Khi thêm trang, đăng ký component riêng trong Shell.jsx.
