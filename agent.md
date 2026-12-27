# RealGrid Enterprise Lab

Mục tiêu chính là dạy RealGrid2 qua một hệ thống quản trị có dữ liệu liên kết. Mỗi tính năng cần có tình huống nghiệp vụ, thao tác thử, giải thích, mã nguồn và bài tập tương ứng. Ưu tiên chất lượng frontend.

## Bắt đầu mỗi phiên

1. Đọc [lộ trình](spec/README.md), [yêu cầu gốc](spec/requirements.md) và file phase đang làm. Chỉ dẫn mới nhất của người dùng được ưu tiên. Thư mục hiện tại là gốc monorepo.
2. Kiểm tra thay đổi hiện có, phiên bản cài đặt, kết quả kiểm thử gần nhất và phụ thuộc của đầu việc. Giữ nguyên công việc ngoài phạm vi.
3. Khi được yêu cầu triển khai, chọn mục chưa xong đầu tiên có đủ điều kiện trong phase được giao. Làm từng mục theo thứ tự, kiểm thử trước khi chuyển mục. Nếu chỉ được giao lập kế hoạch, dừng ở tài liệu.
4. Cập nhật checkbox, nhật ký trong spec/README.md, tài liệu liên quan và coverage sau mỗi mục. Ghi rõ lệnh đã chạy, kết quả, phần chưa kiểm chứng và việc kế tiếp. Khi bị chặn, ghi nguyên nhân, tiếp tục phần độc lập và giữ mục bị chặn ở trạng thái mở.

## Quy ước triển khai

- Frontend dùng Vite template react, JavaScript ES2022+ ESM, .jsx cho JSX và .js cho phần còn lại kể cả ví dụ. React Router quản lý URL, TanStack Query quản lý dữ liệu server, Zustand giữ trạng thái giao diện chia sẻ. Dùng Axios, React Hook Form, Zod cho dữ liệu runtime, Day.js, Lucide React, Ant Design và CSS Modules.
- Tổ chức theo feature như mục 2 yêu cầu gốc. Đặt nghiệp vụ ngoài component trình bày. Đưa phần dùng chung vào src/realgrid theo mục 8, giữ quyền truy cập GridView, provider, native options, events và methods.
- Chỉ dùng thư viện JavaScript RealGrid2 chính thức cho bảng chính. Đối chiếu [tài liệu](https://docs.realgrid.com/) với package đã khóa phiên bản và thử trên trình duyệt. Ghi URL, version, edition và kết quả. API chưa rõ ghi “Cần xác minh”. Không suy diễn tên API từ tiêu đề bài học, không thay grid khác hoặc hardcode key.
- Backend dùng Java 21, Spring Boot 3.x, Web, Data JPA, Validation, Lombok, Maven, H2 file. Các lớp controller, service, repository, entity, dto, config, exception tách biệt. REST trả DTO. Chạy local không cần Docker, dịch vụ ngoài, đăng nhập hoặc cơ sở dữ liệu riêng.
- Nội dung học bằng tiếng Việt, giữ nguyên thuật ngữ và API tiếng Anh. Mã ví dụ phải sao chép và chạy được. Không tính mock, TODO hoặc thông báo thành công giả là chức năng hoàn tất.

## Điều kiện đóng một phase

- Chạy lại ứng dụng local và các kiểm thử liên quan. Backend dùng JUnit 5, Spring Boot Test và MockMvc. Frontend dùng Vitest, React Testing Library và Playwright với runtime thật cho luồng grid. Ghi riêng bài bị bỏ qua và lý do.
- Kiểm tra loading, empty, error, retry, thành công, xác nhận thao tác phá huỷ, bàn phím, responsive và hai theme trên màn hình thay đổi.
- Đối chiếu tiêu chí cuối file phase và yêu cầu gốc. Ghi quyết định kiến trúc cùng lý do vào docs/. Chỉ đóng khi có bằng chứng hoạt động, không đánh dấu Verified dựa vào tài liệu hoặc mock.
