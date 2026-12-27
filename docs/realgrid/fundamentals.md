# GridView trong React

Mở /products và chọn một dòng, thử sắp xếp theo SKU bằng tiêu đề rồi kiểm tra mã trên nút Sửa. Phân trang và bộ lọc danh mục gọi API. Tiêu đề chỉ tác động tập dữ liệu đang tải trong provider.

Dùng [hướng dẫn cấu hình](https://docs.realgrid.com/guides/setting/license) để lấy chuỗi key của domain. Đặt giá trị thuần trong VITE_REALGRID_LICENSE ở frontend/.env.local và khởi động lại Vite. Ứng dụng cũng nhận literal JavaScript có dấu nháy và dấu chấm phẩy. Key được đưa vào bundle trình duyệt, không đưa file môi trường vào git.

Khi thêm grid, giữ fields, columns và configure ổn định. Tham khảo frontend/src/realgrid/hooks/useRealGrid.js. Hook tạo một cặp GridView và LocalDataProvider trên mỗi lần mount, liên kết qua setDataSource, áp dụng setFields trước setColumns và chỉ gọi setRows khi cần. Đặt event theo module trong configure. onLoad nhận hai instance sau khi nạp rows. ResizeObserver gọi resetSize. Cleanup huỷ observer, grid và provider khi unmount.

[CheckBar](https://docs.realgrid.com/guides/grid-components/check-bar) trả về data row qua getCheckedRows. Dùng provider lấy ID cho từng data row thay vì dùng thứ tự hiển thị. [Xuất Excel](https://docs.realgrid.com/guides/excels/excel-export) sử dụng JSZip cho dữ liệu trên trang. Đối chiếu file tải về trong frontend/e2e/products.spec.js.
