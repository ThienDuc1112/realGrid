# Khảo sát 01.1 · 26/12/2026
| Thành phần | Phiên bản chọn |
|---|---|
| Java / Maven | Microsoft 21.0.11 / 3.9.16 |
| Spring Boot | 3.5.15 |
| Node / npm | 20.10.0 / 10.2.3 |
| Vite / React | 6 / 19 |
| RealGrid JS | 2.10.3 theo npm view realgrid version |
| Playwright | Chrome cài sẵn |
## Bằng chứng chạy thật

Tại /coverage, theo dõi từng bài từ frontend/src/features/learning/catalog.js và topics.js. Có 140 ID gốc và ID 141 [TreeView](https://docs.realgrid.com/guides/tree/tree-view). Đây là kết quả kiểm tra ngày 26/12/2026. Khi thay bài, hạ trạng thái và cập nhật bằng chứng sau khi chạy lại. Không suy rộng từ key localhost sang quyền sử dụng ở domain khác.

- Implemented khi có mã, nội dung và demo. Tested khi Playwright mở bài với RealGrid 2.10.3, tìm được đủ năm tab, bấm thao tác và quan sát grid sau khi áp dụng cấu hình. frontend/src/features/learning/source.test.js kiểm tra 141 module JSX độc lập có thể biên dịch.
- Verified theo hành vi cụ thể trong 141 demo. frontend/e2e/learning.spec.js kiểm tra thêm 104 bài. frontend/e2e/events.spec.js kiểm tra 37 bài còn lại gồm 45, 47, 51, 52, 54, 55, 62, 65, 67, 68, 78, 79, 83, 84, 90, 91, 101, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 120, 126, 127, 129, 130, 131, 132, 139. Phạm vi gồm cấu hình, giá trị, callback và thao tác tương tác tuỳ bài. Ví dụ bài 78 kéo chọn ba dòng, bài 125 kiểm tra giá trị sau khi dùng thanh trượt, bài 132 kiểm tra lời gọi window.print bằng hàm thay thế. Chưa thử máy in vật lý. Trạng thái được ghi trong topics.js sau lần chạy, không tự đọc kết quả CI.
- Báo cáo tải xuống liệt kê bài chưa xác minh theo bộ lọc. Nếu thiếu demo, thiếu bằng chứng hoặc test không đạt thì hàm complete không tính bài đó vào tỷ lệ hoàn thành.

## Tài liệu đã đối chiếu

[License](https://docs.realgrid.com/guides/setting/license), [GridBase](https://docs.realgrid.com/en/refs/Class/GridBase), [GridView](https://docs.realgrid.com/refs/Class/GridView), [DataProviderBase](https://docs.realgrid.com/en/refs/Class/DataProviderBase), [LocalDataProvider](https://docs.realgrid.com/en/refs/Class/LocalDataProvider.en), [FixedOptions](https://docs.realgrid.com/en/refs/Interface/FixedOptions), [Context menu](https://docs.realgrid.com/en/guides/grid-components/context-menu), [Excel](https://docs.realgrid.com/guides/excels/excel-export), [TreeView](https://docs.realgrid.com/guides/tree/tree-view). Đối chiếu tên API bằng realgrid/dist/main.d.ts build 2207. Các bài minh hoạ tích hợp ứng dụng như DOM editor, đọc XLSX và in trình duyệt nêu rõ cơ chế trong ví dụ.
19 [trang thực hành](workshops.md) có kiểm thử riêng trong frontend/e2e/workshops.spec.js và frontend/e2e/advanced.spec.js. Không tính thêm vào 141 bài.
