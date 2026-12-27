# 02 · Product Management

Sau 01, phát triển grid đầu tiên thành /products. Dùng đủ 12 trường trong [mục 5, module 1](requirements.md). Chuẩn bị ví dụ cho bài 01–29, 45–56 và 85–91.

- [x] **02.1 CRUD.** Hoàn thiện /api/products và /api/products/{id}. Kiểm tra SKU duy nhất, giá và tồn không âm, ngày do server quản lý. Chốt cách xử lý sản phẩm có liên kết trước khi xoá. Thêm bulk delete theo ID, báo lỗi rõ khi vướng quan hệ.
- [x] **02.2 Grid.** Tách productFields, productColumns, productStyles, productEvents. Kiểm chứng setFields, setColumns, setRows. Khai báo kiểu dữ liệu và header/footer. Thử đổi độ rộng, resize, ẩn/hiện, sắp thứ tự, căn lề, định dạng ô, số, tiền, ngày và boolean. Giữ giá trị gốc để sort đúng.
- [x] **02.3 Tương tác.** Tách filter, toolbar và status bar. Hỗ trợ search, sort, filter, paging, chọn ô, dòng, checkbox, CheckBar, StateBar và RowIndicator. Phân biệt demo local trên tập đã tải với truy vấn toàn bộ trên server. Reset page khi đổi bộ lọc.
- [x] **02.4 Ghi dữ liệu.** Form thêm/sửa có Zod và lỗi từ server. Xác nhận xoá đơn và hàng loạt. Chỉ báo thành công và invalidation sau API thành công. Xuất Excel có nhãn phạm vi dữ liệu, kiểm tra yêu cầu license.

## Nghiệm thu

MockMvc kiểm tra CRUD, trùng SKU, keyword, category và sort price giảm dần. Playwright tạo sản phẩm, lọc, sửa, reload, chọn sau sort, xoá nhiều theo ID và kiểm tra file Excel. Thử xoá thất bại và xác nhận dữ liệu vẫn còn.
Chrome đã kiểm tra chọn theo ID sau sort, xuất XLSX theo trang, chặn lô lỗi và xoá lô hợp lệ.
