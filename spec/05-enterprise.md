# 05 · Nghiệp vụ mở rộng và Dashboard

Sau 04, làm từng màn hình độc lập theo [mục 4 và mục 5, module 5–7](requirements.md). Mỗi tài nguyên có REST CRUD, truy vấn, DTO và test riêng.

- [x] **05.1 /employees.** Xem, sửa, lọc phòng ban, sort lương, tô điểm hiệu suất. Thử icon, ảnh khi hỗ trợ, nút, link, tooltip, style động, header/footer riêng, cột động, ẩn/hiện và cố định, dòng cố định nếu hỗ trợ. Lưu layout theo màn hình và phiên bản schema, cho reset khi cấu hình cũ lỗi.
- [x] **05.2 /customers.** Filter một/nhiều cột và tuỳ chỉnh, search, find tiếp theo và highlight. Điều hướng dòng bằng phím, focus, chọn nhiều, context menu, copy/paste có validate và export đúng ID được chọn. Tính totalOrders và totalSpent theo quy ước trạng thái đơn.
- [x] **05.3 /finance.** Dùng /api/transactions với from và to, thống nhất biên ngày. Nhóm nhiều cấp theo department và category, sort trong nhóm, sum/average/min/max/count cho footer nhóm và bảng. Chốt profit, tax và netAmount, định dạng tiền, tô số âm. Xuất báo cáo theo đúng bộ lọc và phạm vi.
- [x] **05.4 Import/export.** Xác minh Excel import, export, print và phụ thuộc theo edition. Làm luồng import mẫu trên sản phẩm, map cột, xem trước, báo dòng lỗi, xác nhận rồi gọi API. Ghi rõ phần do ứng dụng xử lý. Không giả lập API RealGrid.
- [x] **05.5 Dashboard.** Tổng hợp từ H2 cho sản phẩm, khách hàng, đơn, nhân viên, doanh thu, sản phẩm tồn thấp và đơn chờ. Hiển thị biểu đồ doanh thu, xu hướng bán, phân bố trạng thái đơn, thống kê tồn và RealGrid giao dịch gần đây. Có thể dùng Recharts. Widget mở đúng route kèm filter. Hoàn thiện Settings, điều hướng, tìm kiếm và thông báo.

## Nghiệm thu

Kiểm tra layout sau reload và reset, paste sai, import trùng SKU, mở file xuất và đối chiếu tổng tài chính bằng fixture có số âm và null. So từng KPI với truy vấn cùng điều kiện, kiểm tra dashboard cập nhật sau mutation.
