# Fields và columns

Tại /products, thử ẩn Ngày tạo rồi hiện lại. Trường createdAt trong provider vẫn còn vì thuộc tính visible chỉ tác động cột. Xem productFields.js, productColumns.js và productStyles.js trong frontend/src/features/products/grid/.

Khai báo field kiểu number trước khi định dạng tiền. Với datetime, chuyển thời điểm ISO sang Date trước khi nạp. Giá trị lưu trong provider phải giữ kiểu gốc. Thứ tự hiển thị có thể thay bằng setColumnLayout. Bài 07–29 minh hoạ tách trường dữ liệu, thuộc tính hiển thị, bố cục và header.
