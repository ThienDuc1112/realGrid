import { lessons } from './catalog.js'
import { labs } from './labs.js'

// API, option, experiment value, explanation, exercise with expected outcome, common mistake
export const topics = {
  ...Object.fromEntries(Object.entries(labs).map(([id,[api,why,exercise,mistake]])=>
    [id,[api,'lesson',Number(id),why,exercise,mistake]])),
  1:['GridView','rows',3,'RealGrid tách nơi lưu bản ghi khỏi phần trình bày. Danh mục sản phẩm có thể thu gọn mà không đổi cấu trúc cột.','Giảm mẫu xuống ba sản phẩm. Bảng còn ba dòng và tổng thay đổi.','Nhầm bảng đang hiển thị với toàn bộ dữ liệu trên server.'],
  2:['realgrid','theme','dark','Cài realgrid bằng npm trong Vite, import GridView và LocalDataProvider. Nạp CSS cùng phiên bản để bảng có đủ kiểu hiển thị.','Chuyển sang CSS tối. Nền grid thay đổi và sáu sản phẩm vẫn còn.','Chỉ import JavaScript hoặc quên đặt chiều cao container.'],
  3:['RealGrid.setLicenseKey','indicator',false,'Cấu hình VITE_REALGRID_LICENSE rồi khởi động lại Vite. Truyền chuỗi key hợp lệ trước khi tạo GridView. Mã ví dụ đọc biến môi trường.','Kiểm tra grid hoạt động bằng cách tắt số thứ tự. Quan sát demo không hiển thị lỗi license.','Dán cả phép gán JavaScript hoặc dùng key của domain khác. Không đưa key vào mã nguồn.'],
  4:['GridView','header',false,'GridView quản lý cách trình bày. Có thể thay tiêu đề khi tái sử dụng cùng dữ liệu trong bản xem nhanh.','Ẩn tiêu đề. Dữ liệu và tổng tiền vẫn còn.','Khởi tạo lại GridView mỗi khi thay thuộc tính giao diện.'],
  5:['LocalDataProvider','rows',1,'Provider giữ bản ghi theo fields. Đây là nơi nạp kết quả truy vấn của từng trang.','Thử nạp một dòng. Giá bàn phím là toàn bộ tổng.','Cho rằng LocalDataProvider tự tải thêm từ REST.'],
  6:['destroy','frame',180,'Khởi tạo trong effect khi DOM đã sẵn sàng. Cleanup cần huỷ observer, grid và provider trước khi mount lại.','Thu nhỏ khung rồi dùng nút Làm lại. Mỗi lần mount chỉ có một grid và không nhân đôi dòng.','Giữ observer đang tham chiếu instance đã bị huỷ.'],
  7:['setFields','visible',false,'Field mô tả dữ liệu trong provider. Field created có kiểu datetime và có thể tồn tại dù cột ngày bị ẩn.','Ẩn cột ngày rồi bật lại. Ngày đầu tiên vẫn là 10/05/2025.','Đổi tên field nhưng bỏ sót fieldName trong cột.'],
  8:['setColumns','reverse',true,'Column xác định tiêu đề, độ rộng và fieldName hiển thị. Dữ liệu trong provider vẫn giữ nguyên thứ tự trường.','Đảo thứ tự cột. Ngày tạo chuyển sang đầu bảng và khớp từng sản phẩm.','Dựa vào vị trí cột để tra trường dữ liệu.'],
  9:['dataType','number','#,##0.00','Giá dùng number, ngày dùng datetime và trạng thái bán dùng boolean. Kiểu gốc quyết định cách so sánh.','Đổi định dạng rồi sắp tăng theo giá. Cáp USB-C có giá nhỏ nhất.','Chuyển giá sang chuỗi có dấu phân cách trước khi nạp.'],
  10:['setFields','date','yyyy-MM-dd','Khai báo fields trước khi gắn columns và nạp rows. Chuyển ngày API thành Date để định dạng ổn định.','Đổi mẫu ngày. Sản phẩm đầu hiện 2025-05-10 khi chưa sắp xếp.','Gọi setFields mỗi lần nhận kết quả truy vấn khiến mất trạng thái.'],
  11:['setColumns','width',240,'Dùng setColumns để đặt danh sách cột ban đầu. Sau đó chỉnh từng thuộc tính khi người dùng đổi bố cục.','Tăng độ rộng tên lên 240 px. Cột nhóm giữ nguyên kích thước.','Tạo lại tất cả cột khi chỉ cần đổi độ rộng một cột.'],
  12:['setRows','rows',3,'setRows thay thế tập bản ghi. Cần xác nhận trước khi ghi đè dữ liệu kho đang sửa.','Giảm số dòng rồi làm lại. Tổng của ba dòng đầu bằng 1.695.000 ₫.','Dùng setRows để nối trang tiếp theo khiến trang trước biến mất.'],
  13:['setDisplayOptions','selection','rows','Tùy chọn hiển thị quy định cách chọn dữ liệu. Khi xử lý đơn, chọn cả dòng giúp nhận biết bản ghi hiện hành.','Bật chọn dòng và nhấp một ô. Toàn dòng được chọn.','Nhầm vùng chọn với checkbox của CheckBar.'],
  14:['setColumnLayout','reverse',true,'Bố cục cột phục vụ nhiều vai trò mà không thay đổi schema dữ liệu.','Đảo cột để đưa ngày ra trước rồi làm lại. Kiểm tra tên về đầu bảng.','Thay đổi mảng rows để điều khiển thứ tự cột.'],
  15:['resetSize','frame',180,'Khi khung cha đổi kích thước, ResizeObserver yêu cầu grid tính lại vùng hiển thị.','Thu chiều cao xuống 180 px. Cuộn để thấy dòng cuối.','Đặt chiều cao phần trăm trong container chưa có chiều cao.'],
  16:['setColumnProperty','width',90,'Độ rộng tính theo pixel cho phép cân đối cột tên với thông tin giá.','Thu cột tên xuống 90 px. So sánh phần chữ hiển thị với mặc định.','Chọn độ rộng chỉ dựa trên tiêu đề.'],
  17:['visible','visible',false,'Ẩn ngày tạo khi người dùng chỉ cần so sánh giá.','Tắt cột ngày rồi bật lại. Dữ liệu ngày không bị xoá.','Dùng ẩn cột như cơ chế bảo vệ dữ liệu.'],
  18:['setColumnLayout','reverse',true,'Thứ tự hiển thị độc lập với thứ tự field.','Đảo cột rồi kéo tên về đầu. Kiểm tra giá vẫn đúng.','Dùng chỉ số hiển thị để cập nhật dữ liệu.'],
  19:['width','width',240,'Người dùng có thể kéo mép tiêu đề để mở rộng tên dài.','Tăng độ rộng rồi kéo mép cột sang trái. Quan sát vùng cuộn ngang.','Ghi đè độ rộng người dùng vừa chọn sau mỗi render.'],
  20:['styleName','align','right','Class CSS căn văn bản trong ô, không biến đổi giá trị.','Căn phải tên. So sánh vị trí với nhóm hàng.','Áp dụng class toàn cục cho mọi grid trong ứng dụng.'],
  21:['styleName','align','center','Dùng class riêng để đồng bộ kiểu cột với thiết kế ứng dụng.','Căn giữa tên sản phẩm và kiểm tra quy tắc demo-center trong mã.','Quên import kiểu CSS cho class đã khai báo.'],
  22:['setHeader','header',false,'Header cung cấp nhãn, thao tác sort và bộ lọc.','Ẩn header rồi tìm nút lọc. Bật lại để tiếp tục lọc.','Ẩn tiêu đề khi người dùng vẫn cần thao tác trên đó.'],
  23:['setFooter','footer',false,'Footer tính tổng các mức giá trong ví dụ để đối chiếu nhanh.','Tắt rồi bật footer. Dòng tổng hiện trở lại.','Coi tổng của các đơn giá là giá trị tồn kho.'],
  26:['setFixedOptions','frozen',true,'Cố định mã hoặc tên giúp giữ ngữ cảnh khi xem bảng rộng.','Giảm độ rộng cửa sổ rồi cuộn ngang. Cột tên đứng yên.','Cố định quá nhiều cột khiến mất vùng cuộn.'],
  30:['selectionStyle','selection','singleRow','Chọn từng dòng khi xem chi tiết đơn hàng.','Nhấp hai dòng liên tiếp. Chỉ dòng cuối được chọn.','Lấy vị trí đang chọn làm ID lưu server.'],
  31:['setRowIndicator','indicator',false,'RowIndicator đánh số thứ tự hiển thị.','Tắt rồi bật lại và đổi thứ tự giá. Số đầu vẫn là 1.','Dùng chỉ số hiển thị làm khoá chính.'],
  32:['rowHeight','height',48,'Dòng cao giúp thao tác dễ hơn trên màn hình cảm ứng.','Đổi chiều cao và so số dòng thấy được trước khi cuộn.','Quên tính chiều cao header và footer.'],
  37:['groupBy','group',true,'Nhóm sản phẩm theo loại giúp đối chiếu các dòng cùng nhóm.','Bật nhóm và thu một nhóm. Các dòng còn lại vẫn xem được.','Coi dòng tiêu đề nhóm là bản ghi nghiệp vụ.'],
  46:['numberFormat','number','#,##0.00','Định dạng số bổ sung phần thập phân khi hiển thị báo cáo.','Hiện hai chữ số sau dấu thập phân rồi sort giá.','Dùng chuỗi đã định dạng để tính toán.'],
  48:['datetimeFormat','date','yyyy-MM-dd','Ngày kiểu Date cho phép đổi định dạng mà không nạp lại dữ liệu.','Hiện năm trước và kiểm tra tháng 05.','Đổi ngày thành chuỗi theo locale rồi parse lại.'],
  50:['booleanFormat','boolean','N:Y','Nhãn trước dấu hai chấm dành cho false, nhãn sau cho true. Áp dụng cho trạng thái bán.','Thử N:Y rồi đảo Y:N trong Playground. So sánh Giá đỡ và Chuột M5. Với cấu hình này, provider chuyển null của Giá đỡ thành false nên cả hai cùng hiển thị N.','Nhầm thứ tự false và true. Nếu cần giữ trạng thái chưa biết, hãy lưu mã riêng trước khi nạp vào trường boolean.'],
  63:['setEditOptions','editing',true,'Bật chỉnh sửa để người dùng thử thay đổi giá trên bản sao cục bộ.','Sửa giá rồi Enter. Tổng cập nhật, làm lại để khôi phục.','Tưởng commit đã lưu lên server.'],
  76:['setCheckBar','check',false,'CheckBar dùng cho danh sách chọn độc lập với ô đang focus.','Tắt rồi bật lại, đánh dấu hai dòng.','Dựa vào ô hiện hành khi xoá hàng loạt.'],
  77:['setStateBar','state',false,'StateBar hiển thị thay đổi trong provider.','Ẩn thanh, sau đó vào Playground bật chỉnh sửa để xem dòng đã sửa.','Coi trạng thái updated là xác nhận đã ghi H2.'],
  85:['setSortingOptions','sorting',false,'Chặn sort trên tiêu đề khi cần duy trì thứ tự từ server.','Tắt sort rồi bấm tiêu đề giá. Thứ tự không đổi.','Sắp xếp một trang rồi cho là đã sắp toàn bộ dữ liệu.'],
  87:['setColumnFilters','filtering',false,'Bộ lọc cột giới hạn dòng hiển thị theo giá trị.','Tắt và bật bộ lọc Nhóm. Chọn Phụ kiện để chỉ xem ba dòng.','Không thông báo phạm vi lọc local.'],
}

export const levels=['Cơ bản','Cột','Dòng','Định dạng','Chỉnh sửa','Điều hướng','Lọc và sắp xếp','Tổng hợp','Sự kiện','Nâng cao']
const docs='https://docs.realgrid.com/'
export function complete(row) {
  return row.verification==='Verified' && ['Tested','Verified'].includes(row.test)
    && [row.learning,row.implementation].every(v=>['Implemented','Tested','Verified'].includes(v))
    && Boolean(row.demo && row.evidence)
}
const guides = {
  3:'guides/setting/license',24:'en/guides/column/layout',25:'en/guides/column/layout',
  60:'en/guides/editor/dropdown-editor',69:'guides/editing/undo',70:'guides/editing/undo',
  71:'en/guides/editing/row-states',72:'guides/data-manager/data-rollback',76:'guides/grid-components/check-bar',
  84:'en/guides/grid-components/context-menu',129:'guides/excels/excel-export',130:'guides/tip/excel-import',
  133:'en/guides/fill-data/lazy-loading',134:'en/guides/paging/paging1.en',141:'guides/tree/tree-view',
}
// Snapshot of the Chrome suite on 2026-12-26. Only topics with a dedicated outcome assertion qualify.
const gridChecks=new Set([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,46,48,49,50,53,56,57,58,59,60,61,63,64,66,69,70,71,72,73,74,75,76,77,80,81,82,85,86,87,88,89,92,93,94,95,96,97,98,99,100,102,103,104,105,106,119,121,122,123,124,125,128,133,134,135,136,137,138,140,141])
const eventChecks=new Set([45,47,51,52,54,55,62,65,67,68,78,79,83,84,90,91,101,107,108,109,110,111,112,113,114,115,116,117,118,120,126,127,129,130,131,132,139])
export const catalog=lessons.map(([id,level,title])=>{
  const topic=topics[id]
  const modulePath=id>=133 && id<=137?'/performance':[121,122,24,25].includes(id)?'/orders':
    [124,126,127,128].includes(id)?'/employees':level===5?'/inventory':level===8?'/finance':
    level===6?'/customers':level===10?'/playground':'/products'
  const tested=topic && id<=141
  return {
    id,level,title,category:levels[level-1],difficulty:level<=3?'Cơ bản':level<=7?'Trung cấp':'Nâng cao',
    url:docs+(guides[id] || (level===8 || (id>=37 && id<=41)?'guides/row-group/row-grouping':
      [5,7,10,12,33,34,35,36,44,115,116].includes(id)?'en/refs/Class/LocalDataProvider.en':id<5?'tutorial/realgrid-quickstart':'en/refs/Class/GridBase.en')),
    api:topic?.[0] || 'Cần đối chiếu', modulePath, version:'2.10.3', edition:'RealGrid2 JS',
    demo:topic?'/learn/'+id:'', implementation:topic?'Implemented':'Not Started',
    test:tested?'Tested':'Not Started',learning:topic?'Implemented':'Not Started',
    verification:tested && (gridChecks.has(id) || eventChecks.has(id))?'Verified':'Not Started',
    evidence:tested?(eventChecks.has(id)?'e2e/events.spec.js':'e2e/learning.spec.js')+' · demo '+id:'',
  }
})
