# Frontend
frontend/src/ chứa app, router, layouts, services, stores, styles, realgrid và features. Mỗi feature sở hữu pages, components, services, hooks, schemas, constants và grid. Chỉ tách phần chung khi có nhu cầu.

REST → Axios → Zod → TanStack Query → bản sao rows → LocalDataProvider → GridView. Tách effect khởi tạo khỏi cập nhật rows để giữ instance qua refetch. Zustand giữ theme, URL giữ route. StrictMode chạy cleanup giữa các lần mount. Dùng Vite proxy /api để tránh cấu hình CORS cho local.

## Tìm mã nguồn theo trang

Mở `frontend/src/layouts/Shell.jsx` để tra URL và component. Trong `frontend/src/features`, mỗi trang có thư mục riêng.

| URL | Component | Cấu hình RealGrid |
| --- | --- | --- |
| /customers | customers/pages/Customers.jsx | customers/grid/customerGrid.js |
| /employees | employees/pages/Employees.jsx | employees/grid/employeeGrid.js |
| /finance | finance/pages/Finance.jsx | finance/grid/transactionGrid.js |
| /dashboard | dashboard/pages/Dashboard.jsx | Dùng cột giao dịch của finance |
| /performance | performance/pages/Performance.jsx | Dùng cột giao dịch của finance |

Ví dụ, để đọc chức năng chọn nhiều khách hàng, tìm `setCheckBar` trong `customerGrid.js`, rồi đọc `exportCheckedCustomers` trong `Customers.jsx`. Dòng đang sửa và các dòng được đánh dấu là hai trạng thái độc lập. Ba trang danh sách dùng chung `shared/useRecords.js` để gọi API, `shared/RecordList.jsx` để phân trang và `shared/RecordForm.jsx` để thêm, sửa, xoá.

Các trang học nằm trong `learning/pages`, `coverage/pages` và `playground/pages`. Mỗi bảng thực hành có thư mục theo phần cuối URL, ví dụ `workshops/quote/quote.js`. Component `workshops/Workshop.jsx` quản lý vòng đời grid cho các bảng này.

## Thêm module

1. Xác định DTO và hợp đồng lỗi trong docs/api. Tạo schema Zod và service dùng client chung. Dùng query key gồm tài nguyên, trang và toàn bộ điều kiện.
2. Tạo fields và columns cùng hook configure ổn định. Tái sử dụng BaseRealGrid nếu dùng LocalDataProvider. Với bảng chỉnh sửa, xác nhận rời trang và phân biệt provider row với ID server.
3. Thêm route và liên kết sidebar trong layouts/Shell.jsx. Khi mutation hoàn tất, làm mới query liên quan. Xem ví dụ trong features/customers.
4. Viết Vitest cho chuyển đổi và validation. Thêm Playwright cho API thật, fallback lỗi, lựa chọn và theme.
