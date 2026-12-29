# RealGrid ERP — Spring Boot 3.5 + Thymeleaf + MyBatis + RealGrid 2.10.3

Dự án độc lập được thiết kế lại theo kiến trúc **Spring Boot + Thymeleaf (SSR) + MyBatis 3 + RealGrid 2 (Offline Assets)** dựa trên nghiệp vụ và mô hình dữ liệu của dự án hiện tại.

## Điểm nổi bật

- **100% Self-contained & Offline-ready**: toàn bộ `realgrid/main.js`, **7 bộ CSS skin** (`realgrid-style`, `realgrid-white`, `realgrid-sky-blue`, `realgrid-galaxy-blue`, `realgrid-dark`, `realgrid-high-contrast`, `realgrid-red-wine`), `jszip.min.js` và icon đều đóng gói trong `src/main/resources/static/`.
- **Kiến trúc chuẩn Spring Boot 3.5 + Java 21 + MyBatis 3.0.5**: tách bạch `mapper` (Java interfaces + XML SQL), `dto`, `service`, `api` (REST JSON), `web` (Thymeleaf SSR), `config` và `exception`. Khởi tạo schema bằng `src/main/resources/schema.sql`, phân trang/sắp xếp có whitelist chống SQL injection tuyệt đối.
- **Không cần dependency mở rộng Thymeleaf Layout Dialect**: dùng `th:replace` + `th:fragment` thuần của Thymeleaf 3.1.
- **Giao diện Enterprise Light/Dark mode**: đồng bộ tự động giữa ứng dụng và skin CSS của RealGrid2, hỗ trợ Responsive Drawer cho mobile, tìm nhanh trang (`Ctrl+K`), Toast notifications, Modal forms ánh xạ lỗi Bean Validation.
- **Chế độ dự phòng khi thiếu license**: nếu chưa cấu hình `REALGRID_LICENSE`, ứng dụng vẫn hiển thị bảng HTML dự phòng đầy đủ chức năng xem và CRUD.

## Các phân hệ (8 trang)

| Route | Nghiệp vụ & tính năng RealGrid2 |
| --- | --- |
| `/dashboard` | KPI tổng hợp SSR, 4 biểu đồ phân tích CSS, bảng giao dịch gần đây RealGrid2 |
| `/products` | Tìm server-side, CheckBar xóa hàng loạt, nhập lô CSV, xuất Excel (JSZip), CRUD modal |
| `/inventory` | **Batch Editing** trực tiếp trên grid, Undo/Redo, StateBar (C/U/D), Soft Delete, Dropdown Kho, cảnh báo tồn khả dụng |
| `/orders`, `/orders/{id}` | **Master-Detail**, Column Grouping, Cell Merging, Row Grouping, chuyển trạng thái đơn (`PENDING → SHIPPED → COMPLETED`) |
| `/customers` | CheckBar chọn nhiều, Column Filter hạng thành viên, Context Menu, xuất Excel dòng đã chọn |
| `/employees` | Fixed/Pinned 2 cột đầu, Icon & Mailto Link renderer, action button, lưu/khôi phục bố cục cột (`localStorage`) |
| `/finance` | **Multi-level Row Grouping** (Phòng ban → Nhóm), GroupFooter/Footer sum, tô đỏ số âm |
| `/settings` | Chọn Light/Dark, đổi 7 skin RealGrid2, mật độ dòng (Compact/Standard/Comfortable), kiểm tra trạng thái license |

## Khởi chạy nhanh

```powershell
$env:JAVA_HOME = "$env:USERPROFILE\.jdks\ms-21.0.11"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
Set-Location d:\studying\self-learning\React\RealGrid\spring-thymeleaf-realgrid

# (Tùy chọn) Gắn license RealGrid2 hợp lệ cho localhost/127.0.0.1
$env:REALGRID_LICENSE = "your-realgrid-license-key"

# Chạy kiểm thử & build
mvn test
mvn spring-boot:run -Dspring-boot.run.profiles=local
# tat
netstat -ano | findstr :8080
taskkill /PID 3412 /F
```

Mở trình duyệt tại `http://127.0.0.1:8080`.

### Cấu hình License bằng file local (không commit)

Sao chép [application-local.properties.example](src/main/resources/application-local.properties.example) thành `src/main/resources/application-local.properties` (đã nằm trong `.gitignore`), điền `app.realgrid.license=...` và chạy với `--spring.profiles.active=local`.

- **Dùng Online (CDN)**: xem hướng dẫn chi tiết tại [ONLINE_CDN_GUIDE.md](ONLINE_CDN_GUIDE.md).
- **Seed Profile dữ liệu mẫu** (trên database trống):

Mặc định dùng `MEDIUM` (1.000 sản phẩm). Có thể đổi khi database trống:

- `SMALL`: 100 sản phẩm
- `MEDIUM`: 1.000 sản phẩm
- `LARGE`: 10.000 sản phẩm

```powershell
mvn spring-boot:run -Dspring-boot.run.arguments="--app.seed.profile=LARGE"
```
