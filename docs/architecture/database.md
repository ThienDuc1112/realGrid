# H2 file · thiết kế 01
```mermaid
erDiagram
 Category ||--o{ Product : classifies
 Brand ||--o{ Product : supplies
 Product ||--o{ Inventory : stored
 Warehouse ||--o{ Inventory : holds
 Customer ||--o{ SalesOrder : places
 SalesOrder ||--|{ OrderItem : includes
 Product ||--o{ OrderItem : sold
 Department ||--o{ Employee : employs
 Department ||--o{ FinancialTransaction : records
```
ID số nguyên dài, unique tên danh mục, SKU, mã khách, nhân viên, số đơn và cặp kho–sản phẩm. FK bắt buộc, chặn xoá khi đang tham chiếu. Index FK do H2 tạo, thêm index tên sản phẩm, ngày giao dịch và trạng thái đơn. Ngày nghiệp vụ dùng DATE, thời điểm cập nhật UTC. Cho phép thiếu điện thoại và vị trí kho.

Tiền VND decimal(19,2), làm tròn HALF_UP đến 2 chữ số. Tồn = tổng quantity các kho, khả dụng = quantity − reservedQuantity. Thành tiền = tổng số lượng × giá lúc bán − giảm giá + thuế. Tổng chi khách hàng tính đơn COMPLETED. Lợi nhuận = thu − chi, ròng = lợi nhuận − thuế. Tính giá trị dẫn xuất khi đọc để tránh hai nguồn dữ liệu.
