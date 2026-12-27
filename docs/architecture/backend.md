# Backend

Thêm tài nguyên theo luồng entity → repository → DTO Input/Row → service → controller. Đặt ràng buộc trên DTO, ghi dữ liệu trong transaction và dùng EntityGraph cho quan hệ cần hiển thị. Khi thêm cột bắt buộc, chuẩn bị cách nâng cấp file H2 hiện có và cập nhật DataSeeder. Dùng MockMvc để kiểm tra đường thành công, điều kiện biên, FK và rollback trước khi công bố API.
backend/src/main/java/lab/ chứa controller → service → repository → entity. DTO cho biên HTTP, exception cho lỗi, config cho seed. Dùng Spring Data JPA cho API, JDBC batch cho seed để tránh giữ toàn bộ entity. Dùng transaction cho seed và đánh dấu hoàn tất để restart không khôi phục dữ liệu đã xoá. Schema tự tạo ở src/main/resources. Phân trang từ 0, thêm id để ổn định thứ tự.
