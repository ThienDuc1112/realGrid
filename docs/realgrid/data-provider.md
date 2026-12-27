# LocalDataProvider

Dùng provider riêng cho từng grid. Sao chép DTO trước khi nạp để sửa ô không thay đổi cache của TanStack Query. setRows thay toàn bộ dữ liệu, addRows nối thêm. Trước khi thay toàn bộ cần xử lý bản sửa chưa lưu.

Phân biệt dataRow với itemIndex. Khi nhóm hoặc sort, chỉ số hiển thị có thể thay đổi. Truy vết từ grid.getCurrent().dataRow sang provider.getValue(row, 'id') khi cần khoá server. Dòng nhóm không đại diện một bản ghi. Thử bài 33–44 rồi đối chiếu màn hình kho.
