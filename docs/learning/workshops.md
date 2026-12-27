# Bảng thực hành RealGrid2

Thanh bên có ba nhóm **Bảng thực hành**, **Nghiệp vụ mẫu** và **Công cụ học** với 19 trang, 21 bảng. Validation Lab có thể đọc API sản phẩm. Bố cục cá nhân lưu thiết lập trên trình duyệt. Bạn có thể thử sửa rồi đặt lại. Không có yêu cầu lưu lên backend. Mỗi trang có nút mở mã nguồn thật của hàm setup và liên kết về bài học nền tảng.

## Đọc source theo thứ tự nào?

1. Mở frontend/src/features/workshops/Workshop.jsx để xem React gắn grid vào DOM, kết nối provider và huỷ tài nguyên. Mỗi lần đổi trang hoặc đặt lại đều tạo phiên mới. Cả hai view phải được huỷ trước provider dùng chung.
2. Mở thư mục và file .js cùng tên với phần cuối URL. Ví dụ, trang /workshops/quote dùng `frontend/src/features/workshops/quote/quote.js`. Đọc setFields trước để biết kiểu dữ liệu, sau đó xem setColumns để hiểu cách hiển thị và editor. Cuối cùng xem callback và các hàm trả về để tạo nút thực hành.
3. Mở frontend/e2e/workshops.spec.js và frontend/e2e/advanced.spec.js để xem Playwright đối chiếu kết quả. Object testGrid trên DOM chỉ tồn tại khi chạy Vite ở mode test.

| Trang | API đáng đọc | Cách tự kiểm tra |
| --- | --- | --- |
| [Báo giá](http://localhost:5173/workshops/quote) | [valueExpression và valueCallback](https://docs.realgrid.com/en/guides/data-manager/calc-field), onValidateColumn, getSummary | Hai đèn giá 150.000 giảm 10% còn 270.000. Tăng lên ba đèn được 405.000. Cả hai công thức đọc trường gốc. |
| [Lịch trực](http://localhost:5173/workshops/shifts) | [mergeRule](https://docs.realgrid.com/en/refs/Interface/DataColumn), getMergedItems, setColumnLayout, setFixedOptions | Ban đầu mỗi ca có bốn dòng liền nhau. Đổi sort để thấy vì sao ô gộp thay đổi dù provider vẫn có 12 dòng. |
| [Xu hướng bán](http://localhost:5173/workshops/trends) | [SeriesColumn](https://docs.realgrid.com/en/guides/series/spark-column), sparkline, sparkcolumn, bar | Dải m1..m6 đi theo thứ tự khai báo field. Ẩn cột tháng không xoá field. Chỉnh tháng cuối rồi so với thanh mục tiêu. |
| [Duyệt giao hàng](http://localhost:5173/workshops/dispatch) | [CheckBar](https://docs.realgrid.com/en/refs/Interface/CheckBar), setCheckableCallback, checkAll, exclusive | Chỉ DH-01, DH-04, DH-05 đủ cả hai điều kiện. Sau khi sort, đọc mã qua dataRow, tránh dùng itemIndex làm khoá. |
| [Cây tổ chức](http://localhost:5173/workshops/tree) | [TreeView](https://docs.realgrid.com/guides/tree/tree-view), addChildRow, getParent, getChildCount, getDescendants | Thu cây còn hai chi nhánh, mở hết có 15 nút. So sánh số con trực tiếp và số cấp dưới của Hà Nội. |
| [Đặt phòng họp](http://localhost:5173/workshops/booking) | [listCallback](https://docs.realgrid.com/guides/editor/list-callback), checklist, date, onValueChanged | Chi nhánh Đà Nẵng chỉ có Biển và Sông. Đổi chi nhánh phải thay phòng cũ. Chỉnh nhiều ô trên cùng dòng chỉ tạo một trạng thái updated. |
| [Hai góc nhìn](http://localhost:5173/workshops/shared) | [LocalDataProvider](https://docs.realgrid.com/en/refs/Class/LocalDataProvider.en), setDataSource, getItemIndex, onCurrentRowChanged | Sắp bảng phải theo khả dụng. Nhập thêm năm KB-01 ở bảng trái, kiểm tra bảng phải có 11 khả dụng. |

## Kết quả rà soát mã

- Bài 121 và 122 dùng provider riêng. Ví dụ shared.js bổ sung cách dùng chung provider khi hai bảng biểu diễn cùng bản ghi, tránh sao chép dữ liệu rồi tự đồng bộ hai bản sao.
- Bài 141 là cây nhỏ hai cấp. tree.js bổ sung duyệt cây ba cấp, phân biệt ID nút và vị trí đang hiển thị.
- Ở kho, availableQuantity dùng displayCallback để hiển thị giá trị đang sửa. Nếu cần sort và tính tổng trên giá trị mới, hãy thử trường tính toán như free trong shared.js. Quy tắc lưu và kiểm tra tồn kho vẫn nằm ở nghiệp vụ kho.
- Các bài 50 và 51 minh hoạ sự khác biệt giữa dữ liệu gốc có null và trường boolean đã chuyển đổi. Bài 78 đặt nhật ký dưới grid để tránh dịch dòng lúc kéo. Bài 123 đưa cột mới vào layout đang sử dụng.
- Các trang này được kiểm tra riêng. Chúng không làm thay đổi mẫu số 141 của danh mục bài học.

## 12 trang nâng cao

Bạn có thể bắt đầu từ Event Inspector, sau đó thử bảng tính và Validation Lab. Mỗi file ví dụ nằm ở frontend/src/features/workshops theo tên cuối URL. Hàm setup cần các đối tượng đã khởi tạo trong Workshop.jsx. Nút sao chép lấy mã hàm đó.

| Trang | Điểm cần đọc | Bài tự kiểm |
| --- | --- | --- |
| [Bảng lương](http://localhost:5173/workshops/payroll) | setFields, setColumns, valueCallback, getSummary | Sửa phụ cấp An thành 800.000. Khi có thưởng, An nhận 14.000.000. Khi tắt thưởng, An nhận 12.500.000. Mức khấu trừ là số giả định. |
| [Chấm công](http://localhost:5173/workshops/attendance) | Sinh cột từ lịch, fixed options, dropdown và editable | Tháng 2/2027 có 20 ngày làm việc. Đổi ngày 1 sang P rồi chuyển qua tháng 2/2028. Khi quay lại phải còn 19 công. |
| [Đơn mua hàng](http://localhost:5173/workshops/purchase) | listCallback, onRowUpdated, onValueChanged | Đổi nhà cung cấp đầu sang Minh An. Khi chọn Bàn phím, kiểm tra đơn vị Bộ và tổng tiền 1.050.000. |
| [Bảng tính](http://localhost:5173/workshops/sheet) | [PasteOptions](https://docs.realgrid.com/en/refs/Interface/PasteOptions), getSelection, getCellBounds, beginUpdate(true), undo, redo | Kéo nút vuông ở ô đầu xuống dòng 3 rồi hoàn tác cả nhóm. Thử vùng nhiều cột với nút Điền xuống. Tay nắm dùng Pointer Events của trình duyệt, chỉ sao chép giá trị xuống dưới. |
| [Ma trận quyền](http://localhost:5173/workshops/permissions) | Renderer check, getCurrent, beginUpdate, endUpdate | Thử chọn từng checkbox rồi áp dụng cho cả hàng hoặc cột. Nếu tất cả đã bật, lần bấm tiếp theo tắt toàn bộ. Đây chỉ là mẫu UI. |
| [Cây dự án](http://localhost:5173/workshops/projects) | [moveRowSibling](https://docs.realgrid.com/en/guides/tree/tree-node-control.en), getChildren, getParent, removeRow | Thêm một việc dưới Thiết kế, đưa lên trên Phác thảo. Thử xóa cha, sau đó xóa nút lá và xác nhận. Chỉ di chuyển trong cùng cấp. |
| [Đối soát](http://localhost:5173/workshops/reconcile) | Hai provider, Map theo mã, getItemIndex, styleCallback | GD02 lệch 20, GD04 và GD05 thiếu đối ứng. Sau khi sắp bảng trái, sửa GD02 ở bảng phải thành 320. Số lệch về 0 và số thiếu vẫn là 2. |
| [Phê duyệt](http://localhost:5173/workshops/approval) | onShowEditor, styleCallback, onCellButtonClicked, setContextMenu | Bấm nút cạnh mã phiếu nháp để gửi. Chuột phải trên phiếu chờ để duyệt hoặc trả về. Thử sửa nội dung phiếu đã duyệt. Không có quy trình phê duyệt thật trên máy chủ. |
| [Kho tài liệu](http://localhost:5173/workshops/documents) | registerCustomRenderer, renderer link, Blob và URL.createObjectURL | Đổi dòng sau khi sort, tải TXT, CSV hoặc JSON và kiểm tra nội dung. Biểu tượng dùng DOM, tệp được tạo tại trình duyệt. |
| [Bố cục cá nhân](http://localhost:5173/workshops/personal) | getColumnNames, getActiveColumnFilters, setColumnLayout, setColumnProperty | Đổi vị trí và độ rộng cột, ẩn giá, lọc Thiết bị rồi lưu. Tải lại còn hai dòng. Đặt lại nạp lại cấu hình đã lưu. Dùng Xóa cấu hình để trở về mặc định. |
| [Event Inspector](http://localhost:5173/workshops/events) | onShowEditor, onEditCommit, onCellEdited, onRowUpdated, onValueChanged | Xem hai thí nghiệm bên dưới. Nhật ký giữ 60 sự kiện gần nhất theo thứ tự mới nhất trước. |
| [Validation Lab](http://localhost:5173/workshops/validation) | [onValidateRow](https://docs.realgrid.com/en/guides/validation/custom-row-validation), onValidateColumn và kiểm tra bất đồng bộ | Sửa giữ chỗ thành 30 ở dòng tồn 10. Thử tạo mã trùng. Đặt lại rồi thay DEMO-404 bằng SKU-00003 để kiểm tra ba mã trên seed mẫu. |

## Hai thí nghiệm với Event Inspector

1. Xóa nhật ký, sửa số lượng trong grid và nhấn Enter. Tìm onShowEditor, onEditCommit và onRowUpdated. Nhấn Esc ở lần sau để so sánh. Giá trị truyền vào onEditCommit là giá trị đang đề nghị, cần kiểm tra dữ liệu provider sau khi ghi.
2. Bấm Sửa qua provider. Quan sát onValueChanged khi dùng setValue. Trong RealGrid2 2.10.3 trên Chrome, editor ghi cả dòng qua onRowUpdated. Vì vậy purchase.js xử lý cả hai callback, với biến syncing để tránh tự gọi lặp lại.

Ở Validation Lab, callback của dòng nhận giá trị theo tên trường trong lần chạy thử. So sánh values.reserved với values.stock. Kiểm tra trùng dùng toàn bộ các dòng mẫu. Nút kiểm tra API chỉ gửi GET tới /api/products với keyword, phân trang và so khớp SKU chính xác. Một số thứ tự yêu cầu giúp loại kết quả cũ khi dữ liệu thay đổi. Thao tác rời trang hoặc đặt lại hủy fetch qua AbortController.
