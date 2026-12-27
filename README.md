# RealGrid Enterprise Lab

Ứng dụng quản trị chạy local kết hợp 141 bài thực hành RealGrid2. Bắt đầu ở /dashboard hoặc /learn/1. Sidebar có thể thu gọn trên màn hình nhỏ.

| Route | Thao tác thử |
| --- | --- |
| /dashboard | Mở sản phẩm tồn thấp, kiểm tra điều kiện lọc |
| /products | Tìm SKU, thêm, sửa, chọn nhiều, nhập và xuất Excel |
| /inventory | Chỉnh tồn, undo/redo, kiểm tra lỗi rồi lưu lô |
| /orders và /orders/2 | Nhóm, xem chi tiết, sửa đơn chờ |
| /employees | Ghim cột, lưu và khôi phục bố cục |
| /customers | Tìm trong trang, chọn nhiều và xuất khách hàng |
| /finance | Nhóm nhiều cấp, xem tổng và xuất trang |
| /learn, /coverage | Xem demo, bài tập, mã nguồn, tình trạng kiểm tra |
| /playground | Thử cấu hình trên bản sao dữ liệu và lưu cục bộ |
| /performance | So sánh nạp toàn bộ với phân trang server |

## Khởi động

Mở hai terminal từ gốc dự án. Dùng JDK 21, Maven 3.9, Node 20.10 và npm 10.

```powershell
$env:JAVA_HOME="$env:USERPROFILE\.jdks\ms-21.0.11"
$env:Path="$env:JAVA_HOME\bin;$env:Path"
Set-Location backend
mvn verify
java -jar target/realgrid-lab-1.0.0.jar --spring.profiles.active=local
```

Điều chỉnh JAVA_HOME nếu cài JDK nơi khác. API ở http://127.0.0.1:8080/api/products. Console /h2-console chỉ bật với local, URL jdbc:h2:file:./data/realgridlab, user sa, mật khẩu trống. Chỉ dùng cho máy phát triển.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Mở http://localhost:5173. Nếu chưa cấu hình, đặt VITE_REALGRID_LICENSE trong frontend/.env.local theo .env.example rồi khởi động lại Vite. Cũng có thể dùng frontend/.env. Dùng key hợp lệ cho domain, không commit. Biến VITE được gửi tới trình duyệt. Xem [cấu hình chính thức](https://docs.realgrid.com/guides/setting/license).

Chạy npm.cmd test, npm.cmd run build và npm.cmd run e2e trong frontend. Xem [tiến độ](spec/README.md).

Để chạy Playwright trong terminal frontend trên máy hiện tại, đặt JAVA_HOME và Path như terminal backend. Test tự khởi động hệ thống độc lập và yêu cầu bản JAR mới nhất. Xem [cách đo bản LARGE](docs/realgrid/performance.md).

## Hướng dẫn

Để học qua ví dụ, mở [Báo giá](http://localhost:5173/workshops/quote) rồi chọn **Bảng thực hành** ở thanh bên. Xem [hướng dẫn 19 trang và 21 bảng](docs/learning/workshops.md). Mỗi trang hiển thị mã đang chạy và có nút đặt lại. Xem [Event Inspector](http://localhost:5173/workshops/events) để theo dõi các callback. [Validation Lab](http://localhost:5173/workshops/validation) có thao tác đọc API sản phẩm. Kiểm tra riêng bằng npm.cmd run e2e -- workshops.spec.js advanced.spec.js trong frontend.

- [Kiến trúc frontend](docs/architecture/frontend.md), [backend](docs/architecture/backend.md), [database](docs/architecture/database.md)
- [Danh mục](docs/api/catalog.md), [kho](docs/api/inventory.md), [đơn hàng](docs/api/orders.md), [nghiệp vụ mở rộng](docs/api/enterprise.md)
- [Grid đầu tiên](docs/realgrid/fundamentals.md), [lộ trình học](docs/learning/roadmap.md), [bài tập](docs/learning/exercises.md), [phạm vi đã kiểm tra](docs/learning/coverage.md)

## Seed và reset

Trên database trống, thêm --app.seed.profile=SMALL (100 sản phẩm), MEDIUM (1.000) hoặc LARGE (10.000, mặc định) vào lệnh java. Dùng --app.seed.enabled=false để bỏ seed. H2 chèn theo lô 2.000 dòng trong một transaction. Bảng seed_history ngăn chèn lại kể cả khi đã sửa hoặc xoá dữ liệu. Đổi profile trên file đã seed không thay đổi dữ liệu.

Để tạo lại riêng dữ liệu demo, dừng backend, kiểm tra đúng thư mục backend và xác nhận đổi tên file cũ bằng PowerShell. Sau đó khởi động lại với profile mong muốn. Giữ bản sao để phục hồi.

```powershell
if ((Read-Host 'Gõ RESET để sao lưu database demo') -ceq 'RESET') {
    Rename-Item -LiteralPath ./data/realgridlab.mv.db -NewName "backup-$(Get-Date -Format yyyyMMddHHmmss).mv.db"
}
```

Playwright cần Chrome, JDK 21 trên PATH và JAR đã build bằng mvn verify. Test tự mở H2 in-memory trên cổng API 18080 và Vite ở 5174, bỏ qua test runtime khi thiếu license.

## Thử sản phẩm khi chưa có key

Mở /products, chọn Thêm sản phẩm và lưu với một SKU mới. Tìm theo SKU rồi kiểm tra đúng mã trên nút Sửa trước khi thao tác. Khi chưa có license, trang hiển thị thống kê và thông tin sản phẩm đầu trang. Có thể sửa hoặc xoá sản phẩm đó qua form. Sản phẩm seed đã gắn với kho nên thao tác xoá sẽ bị chặn. Xem [hợp đồng API](docs/api/catalog.md).
