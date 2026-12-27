# 01 · Nền tảng

Đầu vào là [yêu cầu mục 1–3, 8–11 và 19](requirements.md). Hoàn thành thiết kế trước khi khởi tạo ứng dụng.

- [x] **01.1 Khảo sát.** Kiểm tra Java, Maven, Node, npm và trình duyệt. Lập bảng phiên bản dự kiến và điều kiện license. Tra [GridBase](https://docs.realgrid.com/en/refs/Class/GridBase.en) và [LocalDataProvider](https://docs.realgrid.com/en/refs/Class/LocalDataProvider.en), lần theo lớp cha và GridView. Ghi nguồn cho khởi tạo, gắn provider, fields, columns, rows, events, cleanup. Sau khi cài đặt đối chiếu lại package. Khởi tạo ma trận coverage theo 06.1.
- [x] **01.2 Thiết kế.** Viết docs/architecture/{database,frontend,backend}.md. Vẽ ERD từ các trường mục 5. Category và Brand liên kết Product, Inventory duy nhất theo Warehouse và Product, Customer có nhiều Order, Order có nhiều OrderItem tham chiếu Product và lưu giá lúc bán. Employee và Transaction liên kết Department. Chốt kiểu tiền thập phân, ngày, null, unique, index, quy tắc xoá, nguồn tồn kho và công thức tổng. Vẽ luồng dữ liệu và cây thư mục trước khi code.
- [x] **01.3 Khởi tạo.** Tạo frontend/ và backend/ cùng cấp theo agent.md, script build/test, jsconfig, cấu hình Vite, biến môi trường mẫu không chứa key, bỏ qua file H2, secrets và output build. Viết README với lệnh chạy thật. Kiểm tra build tối thiểu cả hai.
- [x] **01.4 Database.** Tạo entity, repository, schema tự khởi tạo, H2 file tại jdbc:h2:file:./data/realgridlab với thư mục chạy backend cố định. Chỉ bật H2 Console ở local. Test khoá ngoại, unique và dữ liệu sau restart trên database thử nghiệm.
- [x] **01.5 DataSeeder.** Hỗ trợ app.seed.enabled và app.seed.profile, SMALL cho test nhanh, MEDIUM cho dev, LARGE mặc định đủ số lượng bên dưới. Dùng seed và mốc ngày cố định, tên Việt Nam và quốc tế, null hợp lệ, giá trị trùng, boolean, ngày giờ, trạng thái đa dạng và giá trị biên. Chèn theo phụ thuộc, batch có giới hạn bộ nhớ, xử lý lần chạy dở và chạy lại không nhân bản. Hướng dẫn reset riêng dữ liệu demo có xác nhận.
- [x] **01.6 REST.** Dựng client và hợp đồng chung theo mục 9, 11. Tạo CRUD categories, warehouses, departments và GET products cho grid đầu tiên. Dùng page từ 0, size giới hạn, sort theo danh sách hợp lệ kèm ID ổn định, keyword và filter. Trả content, totalElements, totalPages, number, size. Chuẩn hoá lỗi gồm mã, thông báo, lỗi trường. Test trang rỗng, sort sai, 400, 404 và xung đột.
- [x] **01.7 Shell.** Dựng sidebar đủ mục theo mục 3, breadcrumb, tìm trang, thông báo, avatar, theme sáng/tối, Settings, liên kết coverage và performance. Chỉ bật route đã chạy. Dựng khung tiêu đề, mô tả, KPI, filter, toolbar, grid, phân trang và trạng thái. Đồng bộ token Ant Design và grid. Axios nhận base URL, timeout, params, xử lý lỗi. Query key chứa mọi tham số truy vấn.
- [x] **01.8 Grid đầu tiên.** Cấu hình license theo tài liệu, báo rõ khi thiếu. Tạo BaseRealGrid và useRealGrid mỏng. Dùng DOM ref và instance refs trong effect, cleanup listener, observer, grid và provider. StrictMode không để hai instance sống cùng lúc. Zod kiểm tra DTO, map sang bản sao rows, cập nhật grid hiện có. Thử thay kích thước, refetch, mount và unmount bằng Playwright.

## Mốc LARGE tối thiểu

| Categories | Brands | Products | Customers | Employees | Departments | Warehouses |
| --- | --- | --- | --- | --- | --- | --- |
| 30 | 100 | 10.000 | 5.000 | 1.000 | 30 | 20 |

| Inventory | Orders | Order items | Transactions | Dataset hiệu năng |
| --- | --- | --- | --- | --- |
| 30.000 | 50.000 | 150.000 | 100.000 | ≥ 100.000 |

Có thể dùng transactions làm dataset hiệu năng nếu đáp ứng phép đo phase 08.

## Nghiệm thu

Từ database trống, chạy hai ứng dụng theo README, thấy sản phẩm thật trong RealGrid. Đối chiếu count, quan hệ và tổng tiền trước và sau restart. Mô phỏng API lỗi rồi thử lại. Kiểm tra refetch giữ instance và rời trang giải phóng tài nguyên. Ghi riêng kết quả với license thật.
