# Đơn hàng

GET /api/orders nhận keyword (tên khách hoặc số đơn), status, page, size và sort. GET /api/orders/customers?keyword= tìm tối đa 50 khách theo tên hoặc mã. GET /api/orders/{id} trả order và items.

POST /api/orders tạo đơn PENDING. PUT /api/orders/{id} cập nhật toàn bộ đơn cùng các dòng trong một giao dịch. Giữ itemId của dòng cũ, bỏ itemId khi thêm và bỏ hẳn dòng khi xoá. Không gửi tổng tính sẵn. Ví dụ tạo đơn sau khi seed.

```json
{"orderNumber":"LAB-SO-01","customerId":1,"orderDate":"2026-12-26","discount":50000,"paymentStatus":"UNPAID","orderStatus":"PENDING","items":[{"productId":1,"quantity":2,"unitPrice":550000}]}
```

GET và POST /api/orders/{id}/items đọc danh sách hoặc thêm một dòng. GET, PUT và DELETE /api/orders/{id}/items/{itemId} thao tác từng dòng. Đơn cần 1–200 dòng. DELETE /api/orders/{id} chỉ xoá đơn PENDING.

Tính tiền VND theo đơn giá lúc bán, không phụ thuộc bảng giá hiện tại. Tổng tiền hàng trừ giảm giá không được âm. Thuế bằng 10% sau giảm giá, làm tròn HALF_UP tới 2 chữ số. Thành tiền bằng số sau giảm giá cộng thuế. Đơn mẫu trên có thành tiền 1.155.000 ₫.

PENDING chuyển sang SHIPPED hoặc CANCELLED. SHIPPED chuyển sang COMPLETED. Hai trạng thái cuối chỉ đọc. Thanh toán dùng PAID hoặc UNPAID độc lập. Chuyển trạng thái đơn không sinh bút toán hoặc tự trừ kho.
