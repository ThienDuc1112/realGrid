# Nghiệp vụ mở rộng

GET /api/employees, /api/customers và /api/transactions nhận page, size (tối đa 200), sort và keyword. Dùng POST tại đường dẫn danh sách, GET/PUT/DELETE thêm /{id} ở cuối. Chỉ gửi trường trong Input của EmployeeData, CustomerData hoặc FinanceData.

- Nhân viên lọc departmentId, sort=salary,desc. Điểm từ 0 đến 100.
- Khách hàng lọc đồng thời country, city, loyalty. Số đơn và tiền chi chỉ tính đơn COMPLETED, lấy từ cùng truy vấn tổng hợp cho các ID trên trang.
- Giao dịch lọc departmentId, from và to theo yyyy-MM-dd, gồm cả hai ngày. Lợi nhuận bằng revenue trừ expense. Dòng tiền ròng trừ thêm tax. Tổng nhóm và thao tác Excel giới hạn trên trang đang xem.
- GET /api/dashboard trả KPI của toàn bộ dữ liệu, doanh thu từ giao dịch, số đơn theo tháng, số đơn theo trạng thái, tồn theo kho. GET /api/products?lowStock=true trả sản phẩm có ít nhất một kho với tồn trừ giữ chỗ nhỏ hơn hoặc bằng ngưỡng. Đơn chờ lọc status=PENDING.

## Nhập sản phẩm

POST /api/products/import nhận trường rows là danh sách 1–200 ProductInput như [API sản phẩm](catalog.md). Server từ chối toàn bộ khi trùng SKU. Frontend dùng JSZip và DOMParser để đọc XLSX, không gọi API nhập của RealGrid. Chỉ nhận xl/worksheets/sheet1.xml với giá trị tĩnh, tối đa 2 MB file nén. Tên cột bắt buộc gồm sku, productName, categoryId, brandId, price, cost và active. Dùng mã số danh mục và thương hiệu. File Excel xuất để đọc báo cáo có tên thay vì mã, cần đổi cột tương ứng trước khi nhập lại.
