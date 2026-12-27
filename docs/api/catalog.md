# Catalog API
GET /api/products?page=0&size=50&sort=price,desc nhận thêm keyword tìm theo tên, SKU, brand và category khớp tên danh mục. Sort theo id, sku, productName, price, cost hoặc createdAt.

Với /api/categories, /api/warehouses và /api/departments, GET danh sách hỗ trợ keyword và sort theo id hoặc name. GET /{id} đọc một dòng. POST tạo (201), PUT /{id} sửa (200) nhận JSON {"name":"Lab"} dài 1–100 ký tự. DELETE /{id} xoá (204).

Danh sách trả content, totalElements, totalPages, number và size (1–200). Lỗi 400, 404, 409 trả code, message và fields.

## Sản phẩm

GET /api/brands và /api/categories cung cấp lựa chọn cho form. GET /api/products/{id} đọc chi tiết. POST /api/products tạo mới và PUT /api/products/{id} thay thế thông tin kinh doanh theo mẫu sau.

```json
{"sku":"LAB-01","productName":"Camera Lab","brandId":1,"categoryId":5,"price":2500000,"cost":2000000,"active":true}
```

SKU được chuẩn hoá chữ hoa. Giá không âm, tối đa hai chữ số thập phân. Status lấy từ active. Không gửi tồn kho hay ngày tạo/cập nhật. Sản phẩm mới có tồn bằng 0 cho đến khi nhập kho.

DELETE /api/products/{id} hoặc POST /api/products/bulk-delete với {"ids":[101,102]} cho tối đa 200 ID khác nhau. Trả 204 khi thành công. Nếu thiếu ID trả 404, nếu đã được kho hoặc đơn hàng tham chiếu trả 409. Toàn bộ lô giữ nguyên khi lỗi.
