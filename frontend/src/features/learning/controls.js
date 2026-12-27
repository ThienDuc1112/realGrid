import { z } from 'zod'

export const choices = {
  sorting:['Sắp xếp','Bấm tiêu đề Giá để thử thứ tự số.'],
  filtering:['Lọc','Mở bộ lọc ở tiêu đề Nhóm.'],
  editing:['Chỉnh sửa','Nhấp đúp ô Giá để nhập số.'],
  check:['CheckBar','Đánh dấu sản phẩm bằng ô chọn bên trái.'],
  state:['StateBar','Sửa một ô để xem trạng thái dòng.'],
  indicator:['RowIndicator','Hiển thị số thứ tự của dòng.'],
  validation:['Kiểm tra giá','Bật chỉnh sửa rồi thử nhập giá âm.'],
  selection:['Vùng chọn','Kéo chuột qua hai ô để so sánh vùng chọn.',['block','rows','singleRow']],
  height:['Chiều cao dòng','Dòng cao giúp đọc dữ liệu dễ hơn.',[26,36,48]],
  width:['Độ rộng tên','Quan sát độ rộng cột Sản phẩm.',[90,165,240]],
  visible:['Cột ngày','Ẩn cột vẫn giữ giá trị trong provider.'],
  align:['Căn tên','Thay class CSS của ô trong cột Sản phẩm.',['left','center','right']],
  boolean:['Định dạng boolean','Thứ tự nhãn là false rồi true.',['Không:Có','N:Y','Y:N']],
  date:['Định dạng ngày','Mở cột ngày để so sánh.',['dd/MM/yyyy','yyyy-MM-dd','MM/yyyy']],
  number:['Định dạng số','Đổi cách viết giá và giữ nguyên kiểu số.',['#,##0','0','#,##0.00']],
  theme:['Giao diện','Đổi stylesheet RealGrid cho demo.',['light','dark']],
  group:['Nhóm dòng','Gom sản phẩm theo nhóm hàng.'],
  footer:['Chân bảng','So sánh tổng giá với các dòng.'],
  header:['Tiêu đề','Tắt tiêu đề sẽ ẩn cả công cụ lọc cột.'],
  frozen:['Cố định cột đầu','Thu nhỏ cửa sổ và cuộn ngang.'],
  reverse:['Đảo cột','Đảo thứ tự hiển thị, giữ nguyên fields.'],
  rows:['Số bản ghi','Nạp lại mẫu sẽ bỏ phần đang sửa.',[1,3,6]],
  frame:['Chiều cao grid','Thay đổi khung để thử ResizeObserver.',[180,350,480]],
}

export const settings = z.strictObject(Object.fromEntries(Object.entries(choices).map(([name,[,,values]])=>
  [name,values ? z.union(values.map(v=>z.literal(v))) : z.boolean()])))
export const key = 'realgrid.playground.v1'

export function savedSettings(defaults) {
  try { return settings.parse(JSON.parse(localStorage.getItem(key))) }
  catch { return defaults }
}
