# Đo trên 100.000 giao dịch

Ngày 26/12/2026, Windows 11 x64, Chrome headless 159, Java 21, H2 in-memory profile LARGE, Vite production preview, localhost. Dùng cùng bộ dữ liệu sắp theo ID tăng dần, chưa lọc, không chủ động xoá cache giữa các lần đo. Grid 400 px, dòng 30 px. Bản ghi nạp vào provider khác với số dòng nhìn thấy trong viewport. Tối đa khoảng 14 dòng trong khung, chưa đo số node thực sự vẽ.

| Chế độ | Dòng nạp | API và kiểm tra Zod (ms) | Tổng (ms) |
|---|---:|---:|---:|
| Server lần đầu | 100 | 304,9 | 333,9 |
| Nối tiếp lần đầu | 100 | 145,4 | 173,1 |
| Nối thêm 100 | 200 luỹ kế | 120,3 | 144,2 |
| Phân trang local | 100.000 | 2.990,1 | 3.090,4 |
| Toàn bộ lần 1 | 100.000 | 2.413,6 | 2.506,3 |
| Toàn bộ lần 2 | 100.000 | 2.132,0 | 2.210,0 |
| Toàn bộ lần 3 | 100.000 | 2.379,5 | 2.459,9 |

Khởi tạo grid 64,4 ms, đo riêng. Trung vị ba lần nạp toàn bộ 2.459,9 ms. Tổng từ lúc yêu cầu đến hai requestAnimationFrame sau lần thêm dữ liệu cuối. Số đo gồm mạng, parse, xử lý và cập nhật grid. Các chế độ tải khối lượng khác nhau, không dùng để kết luận chênh lệch tốc độ render thuần. Chưa có số đo heap hay đối chứng trước/sau tối ưu.

[Phân trang local](https://docs.realgrid.com/en/guides/paging/paging1.en) dùng setPaging và setPage. [Nạp nối tiếp](https://docs.realgrid.com/en/guides/fill-data/lazy-loading) dùng onScrollToBottom và addRows. Backend phân trang với id phụ khi trùng giá trị. /api/transactions/benchmark chỉ dùng cho bài đo local, cấp từng lô 5.000. Huỷ truy vấn cũ bằng AbortController.

Để đo lại, build backend và frontend theo README. Trong terminal frontend dùng JDK 21, đặt $env:LAB_BENCH='1' rồi chạy npm.cmd run e2e -- performance.spec.js. Sau đó đặt $env:LAB_BENCH=$null. Mở /performance để so sánh trong phiên. Bài đo chỉ dùng database tạm.

## Đối chứng bổ sung

Cùng ngày, chạy lại trên cùng cấu hình, thời gian nạp toàn bộ là 3.557,5, 3.425,3 và 3.209,7 ms. Trung vị 3.425,3 ms. Không nên suy rộng số đo một máy sang môi trường khác.

Đổi 100 giá trị doanh thu trong provider và đợi hai khung hình. Cập nhật từng ô mất 219,5 ms, trả lại giá gốc theo lô beginUpdate/endUpdate mất 40,1 ms. Đây là một cặp đo theo thứ tự cố định. Không gửi mutation tới API.

Sau khi rời /performance sang /settings, Chrome DevTools Protocol yêu cầu thu gom rác rồi đọc Runtime.getHeapUsage. Bốn mẫu usedSize lần lượt là 12.914.332, 13.537.336, 13.770.156 và 14.023.492 byte. Mẫu đầu sau tải toàn bộ, ba lần sau chỉ mở trang server. Chưa đủ bằng chứng để kết luận có hoặc không có rò rỉ bộ nhớ.

## Lặp kiểm tra 12 lần

Với cùng kịch bản Chrome sau khi thu gom rác, usedSize (byte) lần lượt là 12.912.904, 13.519.952, 13.765.772, 14.017.560, 14.291.384, 14.397.440, 14.445.576, 14.541.020, 14.979.032, 15.072.000, 15.122.204 và 15.165.092. Mỗi lần ra khỏi màn hình, Playwright kiểm tra không còn .rg-root. Heap tăng khoảng 2,15 MiB từ mẫu đầu đến cuối, cần theo dõi thêm để tách hiện tượng làm nóng cache khỏi object còn được giữ tham chiếu. Cùng lần chạy này, 100 ô cập nhật riêng mất 238,3 ms và theo lô mất 22,8 ms. Trung vị nạp toàn bộ là 3.208,5 ms.
