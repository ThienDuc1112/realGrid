# RealGrid2 từ A đến Z với React

**Bạn sẽ tự làm được gì?** Từ một mảng sản phẩm, bạn sẽ dựng bảng có thể sửa, lọc, sắp xếp, tính tiền, chọn nhiều dòng và nhận biết thay đổi để lưu qua REST. Phần sau mở rộng sang cây, hai bảng liên kết, Excel và cách đọc sự kiện.

Tài liệu dùng JavaScript, React 19, Vite 6 và **RealGrid2 2.10.3** theo [package.json](frontend/package.json) của dự án. Bạn chỉ cần biết component, props, `useState`, `useRef` và `useEffect`. Tên API giữ nguyên tiếng Anh để bạn có thể tìm trong IDE.

## Mục lục

| Chặng | Mục tiêu |
| --- | --- |
| [01 · Chuẩn bị](#rg01) | Chạy ứng dụng, cài package, cấu hình license |
| [02 · Mô hình dữ liệu](#rg02) | Phân biệt React, GridView, provider, field và column |
| [03 · Bảng đầu tiên](#rg03) | Sao chép một component hoàn chỉnh và tự kiểm tra |
| [04 · Hiển thị](#rg04) | Kiểu dữ liệu, định dạng, lookup và công thức |
| [05 · Bố cục](#rg05) | Ghim, gộp ô, nhóm tiêu đề và sinh cột động |
| [06 · Chọn và tìm](#rg06) | Dùng đúng itemIndex, dataRow và ID khi sort, filter |
| [07 · Chỉnh sửa](#rg07) | Editor, commit, validation và dropdown phụ thuộc |
| [08 · Sự kiện](#rg08) | Quan sát callback thật và tránh vòng lặp |
| [09 · CRUD](#rg09) | Thêm, sửa, xóa, Undo, Redo và rollback |
| [10 · REST](#rg10) | Nạp trang, giữ bản nháp và lưu lô qua Spring Boot |
| [11 · Báo cáo](#rg11) | Grouping, footer và master-detail |
| [12 · Tùy biến](#rg12) | Renderer, biểu đồ, menu, clipboard và Excel |
| [13 · Cấu trúc nâng cao](#rg13) | TreeView và hai bảng dùng chung hoặc tách nguồn |
| [14 · Tích hợp dự án](#rg14) | Viết một trang mới, lưu layout, quản lý vòng đời |
| [15 · Kiểm thử](#rg15) | Chẩn đoán lỗi và tự đánh giá qua bài tập |

**Nếu bạn chỉ có 30 phút**, đọc mục 02, chạy mục 03, làm thí nghiệm sắp xếp ở mục 06 rồi mở [Event Inspector](http://localhost:5173/workshops/events). Quay lại các mục còn lại khi cần. Các liên kết `localhost` dùng cổng mặc định của ứng dụng này.

<a id="rg01"></a>
## 01. Chuẩn bị môi trường

### Học ngay trong dự án

Nếu frontend và backend đã chạy, mở [bài 1](http://localhost:5173/learn/1) hoặc [Playground](http://localhost:5173/playground). Trong từng bài, thử thao tác ở Demo, đọc Giải thích, mở Mã nguồn rồi tự làm Bài tập. Tab Lỗi thường gặp giúp đối chiếu khi kết quả khác dự kiến.

Để khởi động lại từ đầu, dùng hai terminal PowerShell cùng mở tại thư mục gốc. Dự án dùng JDK 21, Maven 3.9, Node 20.10 và npm 10.

**Terminal backend**

```powershell
Set-Location backend
mvn verify
java -jar target/realgrid-lab-1.0.0.jar --spring.profiles.active=local
```

**Terminal frontend**

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

`npm ci` cài lại dependency theo lockfile. Nếu đã cài xong thì chỉ cần chạy `npm.cmd run dev`. Xem [README](README.md) khi cần cấu hình JDK, H2 hoặc seed. Bảng ở mục 03 chạy hoàn toàn trong trình duyệt.

### Dùng trong một dự án React + Vite riêng

Cài các gói sau trong thư mục chứa `package.json` của ứng dụng riêng.

```powershell
npm.cmd install realgrid@2.10.3
npm.cmd install jszip@3
```

JSZip chỉ cần cho các ví dụ Excel ở đây. Dự án hiện tại đã có cả hai dependency.

Đặt key hợp lệ cho domain đang dùng vào `.env.local` cạnh `package.json` của frontend. Nếu dự án đã đọc được key thì giữ nguyên cấu hình đang có.

```dotenv
VITE_REALGRID_LICENSE=THAY_BANG_KEY_CUA_BAN
```

Khởi động lại Vite sau khi thay file môi trường. Đặt key trước khi tạo grid. Giá trị `VITE_*` được gửi tới trình duyệt, vì vậy đừng dùng nó để chứa mật khẩu máy chủ. Không commit key. Xem [cấu hình license của RealGrid](https://docs.realgrid.com/guides/setting/license) và [hàm chuẩn hóa key trong dự án](frontend/src/realgrid/license.js).

<a id="rg02"></a>
## 02. Hiểu bảng trước khi viết code

Giả sử API trả về một dòng hàng.

```json
{"id":101,"name":"Đèn bàn","qty":2,"price":150000}
```

| Thành phần | Trách nhiệm | Ví dụ |
| --- | --- | --- |
| React | Tạo vùng chứa, nút, thông báo và quản lý vòng đời | Một `div` có chiều cao cụ thể |
| `LocalDataProvider` | Lưu dòng, kiểu dữ liệu và trạng thái thay đổi | `provider.getValue(0, 'qty')` trả 2 |
| Field | Mô tả dữ liệu trong provider | `{fieldName:'qty', dataType:'number'}` |
| `GridView` | Hiển thị, chọn, sửa, sắp xếp, lọc và nhóm | `grid.orderBy(['price'], ['ascending'])` |
| Column | Mô tả cách trình bày một field | `{name:'quantity', fieldName:'qty', header:{text:'Số lượng'}}` |
| API | Lưu dữ liệu lâu dài và kiểm tra quy tắc nghiệp vụ | `POST /api/inventory/batch` |

Trong ví dụ trên, `quantity` là tên cột, `qty` là tên field, còn `Số lượng` chỉ là chữ trên tiêu đề. Khi gọi `setColumnProperty` dùng tên cột. Khi gọi `provider.setValue` dùng tên field. Có thể giữ field `id` trong provider mà không hiển thị thành cột.

```text
GET API → chuẩn hóa dữ liệu → provider.setRows → GridView
                                                   ↓
Người dùng sửa ô → editor → validation → grid.commit()
                                                   ↓
POST / PUT ← tạo DTO ← đọc trạng thái ← provider đã thay đổi
```

Điểm dễ nhầm nhất là `grid.commit()` chỉ hoàn tất chỉnh sửa trên bảng. Bạn vẫn cần gọi API nếu muốn thấy giá trị mới sau khi tải lại trang.

<a id="rg03"></a>
## 03. Tạo bảng đầu tiên có thể chạy độc lập

Trong một ứng dụng React + Vite riêng, sao chép **toàn bộ khối dưới** vào `src/App.jsx` nếu `main.jsx` đang render `App`. Trong dự án hiện tại, có thể lưu thành component riêng để thử, giữ nguyên `main.jsx` và router. Ví dụ có dữ liệu mẫu và không ghi lên server.

```jsx
import { useEffect, useRef, useState } from 'react'
import RealGrid, { GridView, LocalDataProvider } from 'realgrid'
import 'realgrid/realgrid-style.css'

const fields = [
  { fieldName: 'id', dataType: 'number' },
  { fieldName: 'name', dataType: 'text' },
  { fieldName: 'qty', dataType: 'number' },
  { fieldName: 'price', dataType: 'number' },
  {
    fieldName: 'amount', dataType: 'number',
    valueExpression: "values['qty'] * values['price']",
  },
]

const columns = [
  { name: 'name', fieldName: 'name', width: 170, editable: false,
    header: { text: 'Sản phẩm' }, footer: { text: 'Tổng' } },
  { name: 'qty', fieldName: 'qty', width: 110, editable: true,
    header: { text: 'Số lượng' }, editor: { type: 'number', integerOnly: true },
    numberFormat: '#,##0' },
  { name: 'price', fieldName: 'price', width: 130, editable: false,
    header: { text: 'Đơn giá' }, numberFormat: '#,##0' },
  { name: 'amount', fieldName: 'amount', width: 150, editable: false,
    header: { text: 'Thành tiền (₫)' }, numberFormat: '#,##0',
    footer: { expression: 'sum', numberFormat: '#,##0' } },
]

const rows = [
  { id: 101, name: 'Đèn bàn', qty: 2, price: 150000 },
  { id: 102, name: 'Bút', qty: 5, price: 12000 },
  { id: 103, name: 'Ghế', qty: 1, price: 750000 },
]

export default function App() {
  const host = useRef(null)
  const api = useRef(null)
  const [message, setMessage] = useState('Nhấp đúp ô Số lượng để sửa.')

  useEffect(() => {
    const node = host.current
    let grid, provider, observer
    try {
      const raw = import.meta.env.VITE_REALGRID_LICENSE?.trim() || ''
      if (!raw) throw new Error('Thiếu VITE_REALGRID_LICENSE')
      RealGrid.setLicenseKey(raw.match(/^(['"])([^'"\r\n]+)\1\s*;?$/)?.[2] ?? raw)
      provider = new LocalDataProvider(true)
      grid = new GridView(node)
      grid.setDataSource(provider)
      provider.setFields(fields)
      grid.setColumns(columns)
      provider.setOptions({ checkStates: true, softDeleting: true })
      grid.setEditOptions({ editable: true, commitByCell: true })
      grid.setCheckBar({ visible: true })
      grid.setStateBar({ visible: true })
      grid.setFooter({ visible: true })
      grid.setDisplayOptions({ rowHeight: 36 })
      grid.onValidateColumn = (_, column, inserting, value) => {
        if (column.name === 'qty' && (!Number.isInteger(value) || value < 1)) {
          return { level: 'error', message: 'Số lượng phải là số nguyên dương.' }
        }
      }
      grid.onCurrentRowChanged = (_, oldRow, row) => {
        if (row >= 0) setMessage('Đang xem ID ' + provider.getValue(row, 'id'))
      }
      provider.setRows(rows.map(row => ({ ...row })))
      api.current = { grid, provider }
      observer = new ResizeObserver(() => grid.resetSize())
      observer.observe(node)
    } catch (error) {
      console.error('Khởi tạo RealGrid thất bại', error.name)
      setMessage('Kiểm tra license, package và cấu hình bảng.')
    }
    return () => {
      observer?.disconnect()
      api.current = null
      grid?.destroy()
      provider?.destroy()
      node.replaceChildren()
    }
  }, [])

  function inspect() {
    if (!api.current) return
    const { grid, provider } = api.current
    try {
      if (grid.isEditing() || grid.isItemEditing()) grid.commit()
      const ids = grid.getCheckedRows().map(row => provider.getValue(row, 'id'))
      const changed = provider.getAllStateRows().updated || []
      const total = grid.getSummary('amount', 'sum')
      setMessage('ID đã tích ' + (ids.join(', ') || 'chưa có') +
        ' | Dòng sửa ' + changed.length + ' | Tổng ' + total.toLocaleString('vi-VN') + ' ₫')
    } catch {
      setMessage('Kiểm tra ô đang sửa rồi thử lại.')
    }
  }

  return (
    <main style={{ padding: 20 }}>
      <h1>Đơn hàng mẫu</h1>
      <button onClick={inspect}>Kiểm tra dữ liệu</button>
      <p role="status">{message}</p>
      <div ref={host} style={{ height: 350, width: '100%' }} />
    </main>
  )
}
```

### Thử ngay bốn thao tác

1. Bấm **Kiểm tra dữ liệu**. Tổng ban đầu là **1.110.000 ₫** gồm 300.000 + 60.000 + 750.000.
2. Nhấp đúp số lượng Đèn bàn, nhập 3 rồi Enter. Thành tiền dòng đó là 450.000 ₫. Bấm kiểm tra để thấy một dòng sửa và tổng **1.260.000 ₫**.
3. Bấm tiêu đề Đơn giá để sắp tăng dần. Tích ô chọn của Bút rồi bấm kiểm tra. Mã vẫn là **102** dù Bút đã lên đầu.
4. Nhập 0 vào Số lượng. Khi xác nhận, bảng phải từ chối. Nhấn Esc để thoát thao tác đang sửa.

### Đọc vòng đời theo thứ tự

- React gắn `div` vào DOM rồi mới chạy `useEffect`. Grid cần một vùng chứa có kích thước thật.
- `setDataSource` nối view với provider. `setFields` khai báo schema, `setColumns` xác định cách hiển thị, `setRows` nạp dữ liệu.
- `useRef` giữ instance qua các lần render. React state chỉ giữ thông báo cần vẽ lại.
- Khi unmount, ngắt observer, hủy view trước rồi hủy provider. StrictMode có thể chạy chu kỳ tạo và dọn thêm một lần trong môi trường phát triển.

**Cách dùng các đoạn mã tiếp theo**
Các đoạn ngắn dưới đây minh họa từng thao tác riêng. `grid` và `provider` là hai biến trong effect trên hoặc lấy từ `api.current` trong handler đã kiểm tra. Đoạn sửa cấu hình đặt sau `setColumns`, đoạn đọc dữ liệu đặt sau `setRows`. Ví dụ đổi schema phải bổ sung đúng field và column tương ứng. Không ghép tất cả callback vào cùng một chỗ vì lần gán sau ghi đè lần trước.



<a id="rg04"></a>
## 04. Field, column và giá trị hiển thị

### Chọn kiểu dữ liệu theo phép toán

| Dữ liệu | dataType | Giá trị đưa vào | Hiển thị gợi ý |
| --- | --- | --- | --- |
| SKU có số 0 ở đầu | `text` | `'000123'` | Giữ nguyên mã |
| Số lượng | `number` | `1200` | `numberFormat: '#,##0'` |
| Thành tiền | `number` | `150000.5` | `numberFormat: '#,##0.00'` |
| Đang bán | `boolean` | `true` | `booleanFormat: 'Không:Có'` |
| Ngày giờ tạo | `datetime` | `new Date(row.createdAt)` | `datetimeFormat: 'dd/MM/yyyy HH:mm'` |

Giữ số dưới dạng số đến lúc hiển thị. Nếu đưa `'1.200 ₫'` vào field text, sắp xếp sẽ theo chuỗi và công thức số sẽ khó dùng. Dấu phân cách thực tế phụ thuộc locale. Trong ví dụ ở mục 03, formatter của grid và `toLocaleString('vi-VN')` có thể cho hai cách viết khác nhau của cùng một số.

Với ngày chỉ có năm, tháng, ngày, hãy thống nhất quy ước với backend trước khi chuyển sang `Date`. Với timestamp có múi giờ, kiểm tra cả thời điểm gần nửa đêm. Xem [mapping sản phẩm](frontend/src/features/products/pages/Products.jsx).

**Lưu ý về boolean**

Trong [bài 50](http://localhost:5173/learn/50), nhãn trước dấu hai chấm ứng với false, nhãn sau ứng với true. Ở cấu hình mẫu, provider chuyển `null` thành false. Nếu phải phân biệt “Chưa rõ”, “Có”, “Không”, lưu mã ba trạng thái ở field text rồi dùng lookup. Thử [bài 51](http://localhost:5173/learn/51).

### Chọn đúng lớp để biến đổi dữ liệu

| Mục đích | Cách làm |
| --- | --- |
| Thêm dấu phân cách, định dạng ngày | `numberFormat`, `datetimeFormat` |
| Lưu mã nhưng hiển thị tên | `values`, `labels`, `lookupDisplay` |
| Đổi chữ hiển thị theo điều kiện | `displayCallback` |
| Tô màu hoặc khóa một ô | `styleCallback` |
| Có giá trị mới để sắp xếp, tính tổng | Calculated field |
| Vẽ biểu tượng, thanh tiến độ, DOM riêng | Renderer |

Ví dụ dưới đây giữ nguyên số lượng gốc, đổi cách hiển thị khi số lượng thấp. Đặt CSS trong stylesheet của ứng dụng.

```js
grid.setColumnProperty('qty', 'styleCallback', (_, cell) =>
  cell.value <= 2 ? 'qty-low' : undefined
)
```

```css
.rg-root .qty-low {
  background: #fff1db;
  color: #78380c;
  font-weight: 600;
}
```

### Công thức đơn giản và công thức có điều kiện

`amount` ở mục 03 dùng `valueExpression`. Nếu muốn giảm 10% khi mua từ ba sản phẩm, thêm field sau vào cuối `fields` và thêm column trỏ đến `net`. Khai báo field trước khi nạp dữ liệu.

```js
const netField = {
  fieldName: 'net',
  dataType: 'number',
  valueCallback: (_, row, field, names, values) => {
    const qty = values[names.indexOf('qty')]
    const price = values[names.indexOf('price')]
    return Math.round(qty * price * (qty >= 3 ? 0.9 : 1))
  },
}
const netColumn = {
  name: 'net', fieldName: 'net', editable: false,
  header: { text: 'Sau giảm' }, numberFormat: '#,##0',
}
```

Dùng `provider.setFields([...fields, netField])` và `grid.setColumns([...columns, netColumn])` thay hai lời gọi tương ứng trong mẫu. Ba đèn giá 150.000 cho kết quả 405.000. Công thức đọc trực tiếp `qty` và `price`. [Tài liệu calculated fields](https://docs.realgrid.com/en/guides/data-manager/calc-field) nêu giới hạn tham chiếu giữa các trường tính toán và việc các trường này chỉ đọc. Khi lưu đơn thật, server cần tính lại tiền theo quy tắc nghiệp vụ.

**Thực hành**

[Báo giá](http://localhost:5173/workshops/quote) · [Bảng lương](http://localhost:5173/workshops/payroll) · [source bảng lương](frontend/src/features/workshops/payroll.js).

<a id="rg05"></a>
## 05. Bố cục, cột động và gộp ô

Ba thao tác dễ nhầm có kết quả khác nhau.

| Muốn làm gì? | Dùng gì? | Kết quả |
| --- | --- | --- |
| Đặt một tiêu đề phía trên nhiều cột | `setColumnLayout` | Dữ liệu từng dòng giữ nguyên |
| Gộp các ô có giá trị giống nhau nằm liên tiếp | `mergeRule` | Nhiều dòng vẫn tồn tại trong provider |
| Chia dòng thành nhóm có thể mở, thu và tính tổng | `groupBy` | View có thêm hàng nhóm |

Thử ghim cột sản phẩm và nhóm ba cột số của bảng mục 03.

```js
grid.setColumnLayout([
  'name',
  { name: 'sale', header: { text: 'Bán hàng' }, items: ['qty', 'price', 'amount'] },
])
grid.setFixedOptions({ colCount: 1 })
grid.setColumnProperty('name', 'width', 210)
grid.setColumnProperty('price', 'visible', false)
```

Bật lại giá bằng `grid.setColumnProperty('price', 'visible', true)`. Để bỏ nhóm tiêu đề, gọi `grid.setColumnLayout(['name', 'qty', 'price', 'amount'])`. Ghim giữ cột trên màn hình khi cuộn ngang. Trên điện thoại, tránh ghim nhiều cột đến mức hết chỗ cho vùng cuộn.

**Thí nghiệm gộp ô**

Mở [Lịch trực](http://localhost:5173/workshops/shifts). Trong [shifts.js](frontend/src/features/workshops/shifts.js), cột ca có `mergeRule: { criteria: 'value' }`. Đầu tiên bốn dòng cùng ca nằm cạnh nhau. Chuyển sang sắp xếp theo nhân viên rồi quan sát các ô tách ra. Dùng `grid.getMergedItems(itemIndex, 'shift', true, true)` để xem nhóm ô đang gộp.

**Thí nghiệm cột động**

Mở [Chấm công](http://localhost:5173/workshops/attendance). Số ngày lấy bằng `new Date(year, month, 0).getDate()` với `month` từ 1 đến 12. Mỗi ngày tạo một field `d1`, `d2`… và một column tương ứng. Trước khi đổi tháng, commit ô đang sửa và giữ bản sao các dòng. Sau đó dựng lại schema và nạp dữ liệu của tháng đích. Xem [attendance.js](frontend/src/features/workshops/attendance.js).

Nếu chỉ cần đổi thứ tự cột, giữ nguyên fields và rows. Khi thêm cột bằng `addColumn` trên một bảng đã đặt layout riêng, kiểm tra tên cột mới trong layout như [bài 123](http://localhost:5173/learn/123).

<a id="rg06"></a>
## 06. Chọn dòng, sắp xếp, lọc và tìm kiếm

### Ba số có thể cùng chỉ một dòng

Khi sắp bảng mục 03 theo giá tăng dần, vị trí hiển thị của Bút và Đèn bàn đổi chỗ.

| Tên | itemIndex trên màn hình | dataRow trong provider | ID nghiệp vụ |
| --- | ---: | ---: | ---: |
| Bút | 0 | 1 | 102 |
| Đèn bàn | 1 | 0 | 101 |
| Ghế | 2 | 2 | 103 |

`itemIndex` thay đổi theo thứ tự hiển thị. `dataRow` là vị trí dòng của tập dữ liệu hiện tại. Sau khi thay dữ liệu hoặc xóa dòng, vị trí có thể thay đổi. **Dùng ID nghiệp vụ để gọi API.**

```js
grid.orderBy(['price'], ['ascending'])
const item = 0
const row = grid.getDataRow(item)
if (row >= 0) {
  console.log(grid.getValue(item, 'name'))     // Bút
  console.log(provider.getValue(row, 'id'))   // 102
  console.log(grid.getItemIndex(row))         // 0
}
```

Một hàng nhóm có thể không trỏ tới dòng dữ liệu. Khi dùng `getItemIndex` theo chiều ngược lại, kiểm tra kết quả trước khi chọn vì dòng có thể đang bị lọc.

### Ô hiện tại, vùng chọn và CheckBar

```js
grid.setCurrent({ itemIndex: 0, column: 'qty' })
grid.setFocus()
const current = grid.getCurrent()
const selection = grid.getSelection()
const checkedIds = grid.getCheckedRows().map(row => provider.getValue(row, 'id'))
console.log({ current, selection, checkedIds })
```

- `getCurrent()` trả ô đang có con trỏ. Dùng khi bấm nút Sửa.
- `getSelection()` trả vùng đang chọn. Dùng khi sao chép hoặc điền nhiều ô.
- `getCheckedRows()` trả danh sách dataRow đã tích. Dùng khi xuất hoặc xóa theo lô.
- Checkbox trong một cột dữ liệu có thể sửa giá trị boolean của bản ghi. CheckBar trong ví dụ là cơ chế đánh dấu dòng.

Trong [Duyệt giao hàng](http://localhost:5173/workshops/dispatch), `setCheckableCallback` giới hạn việc tích từng dòng. Nút chọn tất cả gọi `checkAll(true, true, true, true)` để xét dòng nhìn thấy, điều kiện được chọn và phát sự kiện. So sánh với [Ma trận quyền](http://localhost:5173/workshops/permissions), nơi mỗi checkbox là một field. Xem [CheckBar](https://docs.realgrid.com/guides/grid-components/check-bar).

### Lọc tại trình duyệt

```js
grid.setColumnFilters('price', [
  { name: 'Từ 100.000', criteria: 'value >= 100000' },
])
grid.activateColumnFilters('price', 'Từ 100.000', true)
console.log(grid.getItemCount(), provider.getRowCount()) // 2 và 3 khi chưa nhóm
grid.activateColumnFilters('price', 'Từ 100.000', false)
```

Hàm sau tìm mã trong các dòng đang hiển thị rồi chuyển con trỏ đến ô tương ứng.

```js
function focusId(grid, provider, id) {
  for (let item = 0; item < grid.getItemCount(); item++) {
    const row = grid.getDataRow(item)
    if (row >= 0 && provider.getValue(row, 'id') === id) {
      grid.setCurrent({ itemIndex: item, column: 'name' })
      grid.setFocus()
      return true
    }
  }
  return false
}
```

**Phạm vi lọc**

Nếu server trả 50 sản phẩm, sort hoặc filter trong grid chỉ xét trang đã nạp. Muốn tìm trong cả danh mục, gọi API với `keyword` và đưa `page` về 0. Xem [bài 92](http://localhost:5173/learn/92) và [bài 93](http://localhost:5173/learn/93).

<a id="rg07"></a>
## 07. Editor, validation và danh sách phụ thuộc

Editor là thành phần nhận giá trị khi sửa. Renderer quyết định ô được vẽ như thế nào. Có thể cho người dùng thấy nhãn “Đà Nẵng” nhưng lưu mã `DN`.

```js
const officeColumn = {
  name: 'office', fieldName: 'office', header: { text: 'Chi nhánh' },
  values: ['HN', 'DN'], labels: ['Hà Nội', 'Đà Nẵng'],
  lookupDisplay: true,
  editor: { type: 'dropdown', textReadOnly: true, commitOnSelect: true },
}
```

Đoạn trên cần field `office` kiểu text. Đặt `grid.setEditOptions({ editable: true, commitByCell: true })` và kiểm tra cột có cho sửa hay không.

| Nhu cầu | Cấu hình gợi ý | Ví dụ |
| --- | --- | --- |
| Văn bản ngắn | `editor: {type:'text', maxLength:45}` | [Đặt phòng họp](http://localhost:5173/workshops/booking) |
| Số nguyên | `editor: {type:'number', integerOnly:true}` | [Báo giá](http://localhost:5173/workshops/quote) |
| Một lựa chọn | `type:'dropdown'`, `values` hoặc `listCallback` | [Đơn mua hàng](http://localhost:5173/workshops/purchase) |
| Nhiều lựa chọn | `type:'checklist'`, `separator:','` | [booking.js](frontend/src/features/workshops/booking.js) |
| Ngày | `type:'date'` với field `datetime` | [bài 59](http://localhost:5173/learn/59) |
| Đúng hoặc sai | `renderer: {type:'check', editable:true}` | [permissions.js](frontend/src/features/workshops/permissions.js) |

### Bốn lớp kiểm tra

1. **Từng ô.** Dùng `onValidateColumn` để chặn số âm, chuỗi trống hoặc tỷ lệ ngoài phạm vi. Khi hợp lệ, không trả lỗi.
2. **Cùng dòng.** Dùng `onValidateRow` khi một điều kiện liên quan nhiều trường.
3. **Nhiều dòng.** Commit trước, duyệt các dòng cần lưu, chuẩn hóa SKU bằng `trim().toUpperCase()` và phát hiện mã trùng.
4. **Máy chủ.** Đối chiếu SKU với API, xử lý lỗi mạng và kiểm tra lại trong giao dịch ghi dữ liệu. Tập dòng local không thể chứng minh một mã là duy nhất trong toàn bộ database.

Đoạn sau dùng schema của [Validation Lab](http://localhost:5173/workshops/validation), có hai field số `stock` và `reserved`.

```js
grid.onValidateRow = (_, itemIndex, dataRow, inserting, values) => {
  if (values.reserved > values.stock) {
    return { level: 'error', message: 'Giữ chỗ vượt số lượng tồn.' }
  }
}
```

Trong bản 2.10.3 chạy với cấu hình mẫu, đối số `values` ở callback này có thuộc tính theo tên trường. Đừng suy ra cấu trúc từ `valueCallback` của calculated field. Mở [validation.js](frontend/src/features/workshops/validation.js) và [hướng dẫn kiểm tra dòng](https://docs.realgrid.com/en/guides/validation/custom-row-validation).

### Dropdown nhiều cấp

Ở [purchase.js](frontend/src/features/workshops/purchase.js), danh sách mặt hàng lấy từ nhà cung cấp và nhóm trên đúng `index.dataRow`. Khi đổi trường cha, kiểm tra xem lựa chọn con còn hợp lệ không. Nếu đã hết hiệu lực thì chọn lại, sau đó tính lại đơn vị và giá. Biến `syncing` bảo vệ chuỗi cập nhật khi callback lại gọi `setValue`. Xem [listCallback](https://docs.realgrid.com/guides/editor/list-callback).

**Bài thử**

đổi nhà cung cấp dòng đầu sang Minh An, chọn Bàn phím. Đơn vị phải là Bộ, ba bộ có tổng tiền 1.050.000. Bấm Đặt lại rồi làm lại bằng editor thay cho nút có sẵn.

<a id="rg08"></a>
## 08. Hiểu sự kiện qua thí nghiệm

Mở [Event Inspector](http://localhost:5173/workshops/events). Xóa nhật ký trước mỗi lần thử. Nhật ký hiển thị sự kiện mới nhất ở trên, nên đọc từ dưới lên để theo trình tự thời gian.

| Thao tác | Callback nên tìm | Dùng khi nào? |
| --- | --- | --- |
| Nhấp một ô | `onCellClicked` | Đọc cột và dòng được nhấp |
| Chuyển con trỏ | `onCurrentChanged`, `onCurrentRowChanged` | Đồng bộ bảng chi tiết |
| Bắt đầu sửa | `onShowEditor` | Quyết định có cho mở editor |
| Xác nhận giá trị | `onEditCommit`, `onCellEdited` | So cũ và mới, ghi nhật ký |
| Sửa qua editor rồi Enter | `provider.onRowUpdated` | Đọc lại cả dòng sau cập nhật |
| Bấm Sửa qua provider | `provider.onValueChanged` | Theo dõi `setValue` trên một field |
| Đổi trạng thái | `onRowStateChanged` | Đánh dấu có bản nháp |
| Lọc, sort, dán | `onFilteringChanged`, `onSortingChanged`, `onRowsPasted` | Đếm lại và cập nhật giao diện |

**Thử nghiệm quan trọng**

Sửa ô số lượng từ 7 lên 20 rồi Enter. Tiếp theo, bấm Sửa qua provider. Trên bản đang dùng, hai thao tác phát callback khác nhau. Nếu chỉ nghe `onValueChanged`, bạn có thể bỏ lỡ thay đổi do editor ghi cả dòng. Lặp lại với Esc để thấy sự khác biệt giữa bắt đầu sửa và ghi thành công.

```js
function syncRow(ds, row) {
  console.log('Dữ liệu mới', ds.getJsonRow(row))
}
provider.onRowUpdated = syncRow
provider.onValueChanged = syncRow
```

Nếu `syncRow` ghi ngược vào provider, so sánh giá trị cũ và mới trước khi ghi. Dùng `try/finally` để luôn nhả cờ chống lặp. Với callback cần trả boolean như `onShowEditor`, nhớ giữ giá trị trả về khi thêm log. Đối chiếu [events.js](frontend/src/features/workshops/events.js) và [GridBase](https://docs.realgrid.com/en/refs/Class/GridBase).

<a id="rg09"></a>
## 09. CRUD và vòng đời bản nháp

Thử trong [Kho hàng](http://localhost:5173/inventory) hoặc với provider mẫu mục 03. Để giữ thông tin các dòng đã xóa đến lúc lưu, hãy cấu hình provider trước khi nạp dữ liệu.

```js
provider.setOptions({
  checkStates: true,
  softDeleting: true,
  deleteCreated: true,
  restoreMode: 'auto',
})
```

| Trạng thái | Ý nghĩa | Cách tạo yêu cầu lưu |
| --- | --- | --- |
| `none` | Chưa sửa kể từ mốc nạp dữ liệu | Bỏ qua |
| `created` | Thêm tại máy | Gửi dữ liệu mới, lấy ID thật từ server |
| `updated` | Sửa bản ghi đã có | Gửi ID và các trường được phép sửa |
| `deleted` | Đã đánh dấu xóa | Gửi ID cần xóa |
| `createAndDeleted` | Thêm rồi xóa, nếu cấu hình còn giữ dòng | Bỏ qua |

Tên trạng thái và việc giữ dòng phụ thuộc cấu hình xóa. Xem [Row States](https://docs.realgrid.com/en/guides/editing/row-states). Dưới đây là một thí nghiệm độc lập trên dữ liệu mục 03, thực hiện ngay sau `setRows`.

```js
const point = provider.savePoint(true)
const row = provider.addRow({ name: 'Sổ tay', qty: 2, price: 25000 })
console.log(provider.getRowState(row))
provider.setValue(0, 'qty', 4)
provider.removeRow(1)
console.log(provider.getAllStateRows())
provider.rollback(point)
```

### Chọn đúng thao tác hủy

- **Esc hoặc `grid.cancel()`** để hủy nội dung đang sửa trong editor.
- **`grid.undo()` và `grid.redo()`** để lùi và tiến từng thao tác. Mẫu mục 03 khởi tạo `new LocalDataProvider(true)` để hỗ trợ lịch sử.
- **`provider.rollback(point)`** để quay về mốc đã lưu trong provider. Trước đó, hủy editor đang mở. Sau khi nạp lại dữ liệu từ server, tạo mốc mới.
- **`provider.clearRowStates(true)`** để dọn trạng thái sau khi lưu thành công theo cấu hình mẫu. Đừng dùng lệnh này để khôi phục các giá trị cũ.

Ở [Bảng tính](http://localhost:5173/workshops/sheet), kéo tay nắm từ dòng 1 đến dòng 3 rồi bấm Hoàn tác một lần. Hai dòng thay đổi được phục hồi cùng lượt nhờ gom thao tác ghi. Mở [sheet.js](frontend/src/features/workshops/sheet.js) để xem `beginUpdate(true)` đi với `endUpdate()` trong `finally`. Đây là lịch sử chỉnh sửa cục bộ, độc lập với transaction của database.

<a id="rg10"></a>
## 10. Nối REST API và lưu lô

### Đọc một trang sản phẩm

Mở [JSON mẫu](http://localhost:5173/api/products?page=0&size=5). Dữ liệu ở `content`. Thuộc tính `totalElements` cho biết số dòng thỏa truy vấn ở server. Ví dụ ánh xạ phản hồi về đúng schema của bảng mục 03, với `qty` tạm lấy từ tồn kho để minh họa.

```js
async function loadProducts(page, keyword, signal) {
  const params = new URLSearchParams({
    page: String(page), size: '50', keyword, sort: 'price,desc',
  })
  const response = await fetch('/api/products?' + params, { signal })
  if (!response.ok) throw new Error('Không tải được trang sản phẩm')
  const result = await response.json()
  return {
    total: result.totalElements,
    rows: result.content.map(p => ({
      id: p.id, name: p.productName, qty: p.stockQuantity, price: p.price,
    })),
  }
}
```

Nếu thử hàm này trong component mục 03, thêm effect sau effect khởi tạo. Cần proxy `/api` như [vite.config.js](frontend/vite.config.js) và backend đang chạy. Khi dùng dữ liệu tồn kho, số 0 hợp lệ, nên đổi validation ở ví dụ đơn hàng hoặc đặt bảng ở chế độ chỉ đọc.

```js
useEffect(() => {
  const controller = new AbortController()
  loadProducts(0, '', controller.signal)
    .then(({ rows, total }) => {
      if (controller.signal.aborted || !api.current) return
      api.current.grid.setEditOptions({ editable: false })
      api.current.provider.setRows(rows)
      setMessage('Đã nạp ' + rows.length + ' trên ' + total + ' sản phẩm.')
    })
    .catch(error => {
      if (!controller.signal.aborted) setMessage(error.message)
    })
  return () => controller.abort()
}, [])
```

Trong màn hình có phân trang, dùng `page` và `keyword` làm dependency. Hủy yêu cầu cũ khi chúng thay đổi. Nếu có bản nháp, yêu cầu lưu hoặc hủy trước khi thay `rows`. Trong ứng dụng này, [useProducts.js](frontend/src/features/products/hooks/useProducts.js) dùng TanStack Query, [api.js](frontend/src/services/api.js) dùng Axios và schema kiểm tra response.

### Lưu lô qua API kho của dự án

**Đây là schema khác với bảng mục 03.** Màn hình kho có `inventoryId`, `warehouseId`, `productId`, `quantity`, `reservedQuantity`, `reorderLevel` và `location`. Không gửi các cột tính toán, tên hiển thị hoặc chỉ số dòng. Đọc [hợp đồng API kho](docs/api/inventory.md) trước khi gọi.

Ví dụ dưới tạo payload trong bộ nhớ. Tên hàm và giới hạn ở đây dành cho API kho của dự án.

```js
function makeInventoryBatch(grid, provider) {
  if (grid.isEditing() || grid.isItemEditing()) grid.commit()
  const { created = [], updated = [], deleted = [] } = provider.getAllStateRows()
  const changes = [...created, ...updated].map(row => {
    const r = provider.getJsonRow(row)
    if (r.quantity < r.reservedQuantity) {
      throw new Error('Tồn nhỏ hơn giữ chỗ tại dataRow ' + row)
    }
    return {
      inventoryId: r.inventoryId ?? null,
      warehouseId: r.warehouseId, productId: r.productId,
      quantity: r.quantity, reservedQuantity: r.reservedQuantity,
      reorderLevel: r.reorderLevel, location: r.location,
    }
  })
  const ids = deleted.map(row => provider.getValue(row, 'inventoryId'))
    .filter(id => id != null)
  return { changes, deleted: ids }
}
```

Bản chạy thật dùng [collectBatch và Zod](frontend/src/features/inventory/schemas/stock.js) để kiểm tra thêm kiểu, giới hạn số và khóa liên kết. Ví dụ gửi lô dưới đây **sẽ ghi dữ liệu** nếu gọi trên API thật. Chỉ gọi từ nút Lưu sau khi đã kiểm tra payload.

```js
async function postBatch(batch) {
  if (!batch.changes.length && !batch.deleted.length) return []
  if (batch.changes.length > 200 || batch.deleted.length > 200) {
    throw new Error('Lô vượt giới hạn của API kho.')
  }
  const response = await fetch('/api/inventory/batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(batch),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.message || 'Không lưu được lô')
  }
  return response.json()
}
```

### Phản ứng đúng với kết quả lưu

| Tình huống | Xử lý giao diện |
| --- | --- |
| Đang gửi | Chặn lưu lặp và chỉnh sửa trong lúc chờ |
| API báo 400 hoặc 409 | Giữ bản nháp, báo trường sai hoặc bản ghi trùng |
| Mất kết nối trước khi nhận phản hồi | Kiểm tra lại dữ liệu trên server trước khi gửi lại lô có dòng mới |
| POST thành công | Dọn trạng thái của lô đã gửi, cập nhật cache, lấy ID và dữ liệu mới từ server |
| POST thành công nhưng GET sau đó lỗi | Báo đã lưu, cho tải lại. Tránh gửi lại lô thành công |

Mở [Inventory.jsx](frontend/src/features/inventory/pages/Inventory.jsx) và tìm `kind==='save'`. Sau đó so với [kiểm thử của kho](frontend/e2e/inventory.spec.js). Luồng này cũng giải thích vì sao cần tách trạng thái đang sửa, đang gửi và đang tải lại.

<a id="rg11"></a>
## 11. Nhóm dòng, tổng và master-detail

### Tổng của trang và tổng của nhóm

Giả sử provider đã có các field `department`, `category` và `revenue` kiểu số đối với doanh thu, với các cột cùng tên.

```js
grid.setFooter({ visible: true })
grid.setColumnProperty('revenue', 'footer', {
  expression: 'sum', numberFormat: '#,##0',
})
grid.setColumnProperty('revenue', 'groupFooter', {
  expression: 'sum', numberFormat: '#,##0',
})
grid.setRowGroup({ expandedAdornments: 'both', collapsedAdornments: 'summary' })
grid.groupBy(['department', 'category'])
```

Thử lần lượt `grid.collapseAll()`, `grid.expandAll()` và `grid.groupBy([])`. Các phép tổng hợp thường dùng là `sum`, `avg`, `count`, `min` và `max`. Có thể đọc số liệu bằng `grid.getSummary('revenue', 'sum')` khi đã cấu hình tổng. Thử [Tài chính](http://localhost:5173/finance) và [bài 102](http://localhost:5173/learn/102).

Nếu bảng chỉ chứa trang hiện tại, cần lấy tổng toàn bộ truy vấn từ backend. Khi đã nhóm, `grid.getItemCount()` có thể tính cả hàng nhóm hoặc thay đổi khi thu gọn. Dùng `provider.getRowCount()` khi cần đếm số dòng trong nguồn local.

### Master-detail

Mở [Đơn hàng](http://localhost:5173/orders). Chọn đơn A rồi chọn nhanh đơn B. Các dòng chi tiết cuối cùng phải thuộc đơn B. Thực hiện theo bốn bước sau.

1. Dùng `onCurrentRowChanged` ở bảng cha. Bỏ qua dòng âm và lấy `orderId` từ provider.
2. Dùng ID đó làm khóa truy vấn và tham số URL. Khi đổi đơn, hủy truy vấn cũ hoặc bỏ qua phản hồi đã hết hiệu lực.
3. Bảng con dùng provider riêng. Xử lý cả ba trường hợp đang tải, không có dòng và API lỗi.
4. Nếu bảng con có bản nháp, xử lý việc lưu hoặc hủy trước khi chuyển đơn.

Xem [Orders.jsx](frontend/src/features/orders/pages/Orders.jsx) và [bài 121](http://localhost:5173/learn/121). Nếu hai bảng cùng chỉnh sửa một tập bản ghi, xem cách chia sẻ provider ở mục 13.

<a id="rg12"></a>
## 12. Renderer, menu, clipboard và Excel

### Từ chữ đến biểu đồ

| Cần hiển thị | Ví dụ nên mở |
| --- | --- |
| Boolean qua checkbox | [Ma trận quyền](http://localhost:5173/workshops/permissions) |
| Thanh đạt mục tiêu, đường hoặc cột nhỏ trong ô | [Xu hướng bán](http://localhost:5173/workshops/trends) |
| Biểu tượng tự vẽ theo loại file | [Kho tài liệu](http://localhost:5173/workshops/documents) |
| Nút hành động và menu chuột phải | [Phê duyệt](http://localhost:5173/workshops/approval) |

Một cột series có thể đọc nhiều trường số. Với sáu field liên tiếp `m1` đến `m6`, thêm cấu hình sau vào danh sách cột.

```js
const trend = {
  name: 'trend', type: 'series', fieldNames: 'm1..m6',
  header: { text: 'Xu hướng' }, width: 185,
  renderer: { type: 'sparkline' }, editable: false,
}
```

Đổi renderer thành `sparkcolumn` để so sánh. Giữ nguyên thứ tự các field nguồn. Xem [hướng dẫn Spark Column](https://docs.realgrid.com/en/guides/series/spark-column).

Khi cần DOM riêng, đăng ký renderer rồi tham chiếu đúng tên. Ví dụ áp dụng cho cột `qty` của mục 03.

```js
grid.registerCustomRenderer('qtyBadge', {
  initContent(dom) {
    this.badge = document.createElement('strong')
    dom.append(this.badge)
  },
  render(view, model) {
    this.badge.textContent = String(model.value ?? '')
    this.badge.style.color = model.value <= 2 ? '#b34710' : 'inherit'
  },
  clearContent(dom) {
    dom.replaceChildren()
    this.badge = null
  },
})
grid.setColumnProperty('qty', 'renderer', { type: 'qtyBadge' })
```

`render` có thể chạy nhiều lần. Cập nhật lại cả nhánh màu bình thường để ô tái sử dụng không giữ màu cảnh báo cũ. Dùng `textContent` với dữ liệu người dùng. Đoạn [documents.js](frontend/src/features/workshops/documents.js) minh họa thêm `button:'action'`, `onCellButtonClicked` và tạo tệp từ Blob.

### Menu chuột phải

```js
grid.setContextMenu([{ label: 'Xem mã' }])
grid.onContextMenuItemClicked = (_, menu, click) => {
  if (menu.label === 'Xem mã' && click.dataRow >= 0) {
    setMessage('ID ' + provider.getValue(click.dataRow, 'id'))
  }
}
```

Lấy dòng tại vị trí mở menu. Ô hiện tại trước khi bấm chuột phải có thể thuộc dòng khác. Với chức năng phê duyệt, kiểm tra trạng thái khi thực hiện hành động và kiểm tra quyền ở server trong hệ thống thật.

### Sao chép, dán và điền xuống

Trong [Bảng tính](http://localhost:5173/workshops/sheet), chọn ô tháng 1, dòng đầu rồi dán khối sau. Các cột cách nhau bằng tab.

```text
11	12
13	14
```

Kết quả ở dòng 2 tháng 2 là 14. Thử Undo, Redo và dán số âm. Khi bật paste, cân nhắc `forceColumnValidation`, `forceRowValidation`, `checkReadOnly` và `stopOnError` trong [PasteOptions](https://docs.realgrid.com/en/refs/Interface/PasteOptions). Nếu cần toàn bộ lô cùng thành công hoặc cùng thất bại, kiểm tra dữ liệu trước khi ghi và dùng transaction phía server.

Tay nắm ở góc ô trong ví dụ là mã ứng dụng dùng `getCellBounds`, Pointer Events và `provider.setValue`. Nút Điền xuống đọc vùng từ `getSelection`, chuyển từng itemIndex thành dataRow rồi chép giá trị ở dòng đầu xuống dưới. Ví dụ này không tự suy diễn chuỗi ngày hay công thức Excel.

### Xuất và nhập Excel

Gọi hàm sau từ nút Xuất và truyền vào instance `grid` đang hiển thị.

```js
async function exportExcel(grid) {
  if (grid.isEditing() || grid.isItemEditing()) grid.commit()
  const { default: zip } = await import('jszip')
  grid.exportGrid({ type: 'excel', target: 'local', fileName: 'don-hang.xlsx', zip })
}
```

Xem [exportGrid](https://docs.realgrid.com/guides/excels/excel-export) và [ProductToolbar.jsx](frontend/src/features/products/components/ProductToolbar.jsx). Kiểm tra file thực tế bằng cách mở tệp và đối chiếu mã, số dòng, giá trị số và các cột đang ẩn. Với phân trang server, ví dụ chỉ xuất dữ liệu đang nạp.

Luồng nhập ở [Sản phẩm](http://localhost:5173/products) do ứng dụng xử lý. [importWorkbook.js](frontend/src/features/products/services/importWorkbook.js) đọc XLSX bằng JSZip và DOMParser theo mẫu quy định, sau đó giao diện cho xem trước và xác nhận. Đây là bộ đọc có giới hạn cho mẫu của dự án. Theo [quy cách nhập](docs/api/enterprise.md), dùng sheet đầu với 1–200 dòng giá trị tĩnh và các tiêu đề `sku`, `productName`, `categoryId`, `brandId`, `price`, `cost`, `active`. Tệp báo cáo xuất ra dùng tên danh mục và thương hiệu nên phải đổi sang mã số trước khi nhập. [Bài 130](http://localhost:5173/learn/130) dùng mẫu ba cột riêng để thực hành, không ghi H2.

<a id="rg13"></a>
## 13. TreeView và nhiều bảng

### Cây cha con

Nếu chỉ muốn gom các đơn theo trạng thái, dùng `groupBy`. Nếu từng dòng có cha riêng, chẳng hạn dự án → hạng mục → công việc, dùng `TreeView` cùng `LocalTreeDataProvider`. [Tài liệu TreeView](https://docs.realgrid.com/guides/tree/tree-view) giải thích cấu trúc phân cấp và giới hạn khác với GridView.

Ví dụ sau dành cho một vùng chứa DOM riêng, đã có CSS và license. Hàm trả về cleanup để React gọi khi tháo component.

```js
import { TreeView, LocalTreeDataProvider } from 'realgrid'

function mountTree(node) {
  const data = new LocalTreeDataProvider(false)
  const tree = new TreeView(node)
  tree.setDataSource(data)
  data.setFields([{ fieldName: 'task' }])
  tree.setColumns([
    { name: 'task', fieldName: 'task', width: 280, header: { text: 'Công việc' } },
  ])
  const project = data.addChildRow(-1, { task: 'Cổng bán hàng' })
  const design = data.addChildRow(project, { task: 'Thiết kế' })
  data.addChildRow(design, { task: 'Phác thảo' })
  data.addChildRow(project, { task: 'Kiểm thử' })
  tree.expandAll()
  return () => {
    tree.destroy()
    data.destroy()
    node.replaceChildren()
  }
}
```

Gọi `useEffect(() => mountTree(host.current), [])` trong component chứa `div ref={host}`. Chỉ dùng một instance cho vùng chứa này. Giá trị `-1` đại diện gốc ẩn. Giữ mã trả về từ `addChildRow` để tạo con đúng cha.

| Câu hỏi | API |
| --- | --- |
| Nút này thuộc ai? | `data.getParent(row)` |
| Có bao nhiêu con trực tiếp? | `data.getChildCount(row)` |
| Danh sách con trực tiếp? | `data.getChildren(row)` |
| Tất cả nút bên dưới? | `data.getDescendants(row)` |
| Tăng, giảm thứ tự cùng cấp? | `data.moveRowSibling(row, -1)` hoặc `+1` |
| Tìm vị trí của nút trong view? | `tree.getItemIndex(row)` sau khi mở nhánh |

Mở [Cây tổ chức](http://localhost:5173/workshops/tree), bấm Hà Nội rồi so số con trực tiếp với tổng số cấp dưới. Tiếp theo mở [Cây dự án](http://localhost:5173/workshops/projects) để thêm việc, đổi thứ tự và xóa nút lá. Quy tắc chỉ xóa nút lá do [projects.js](frontend/src/features/workshops/projects.js) đặt ra cho bài tập.

### Khi nào chia sẻ provider?

| Bài toán | Tổ chức dữ liệu | Cách đồng bộ |
| --- | --- | --- |
| Hai góc nhìn tồn kho | Hai GridView, một provider | Cùng dataRow, chuyển qua `getItemIndex` của view đích |
| Đối soát ngân hàng | Hai GridView, hai provider | Ghép bằng mã giao dịch, xử lý mã chỉ có một phía |
| Đơn hàng và chi tiết | Hai GridView, hai provider | Chọn cha, truy vấn con theo orderId |

Trong [shared.js](frontend/src/features/workshops/shared.js), hai bảng cùng nguồn có thể sắp xếp khác nhau. Khi chọn dòng bên trái, tìm vị trí tương ứng bên phải bằng `getItemIndex`.

```js
left.onCurrentRowChanged = (_, oldRow, row) => {
  if (row < 0) return
  const index = right.getItemIndex(row)
  if (index >= 0 && right.getCurrent().dataRow !== row) {
    right.setCurrent({ itemIndex: index, column: 'sku' })
  }
}
```

Điều kiện so sánh dòng đích ngăn hai callback gọi qua lại. Khi tháo hai bảng, hủy cả hai view rồi mới hủy provider chung một lần.

Trong [Đối soát](http://localhost:5173/workshops/reconcile), GD02 ở hai vị trí khác nhau. Dùng `Map` từ mã đến dataRow cho từng nguồn. Sau khi sửa GD02 bên ngân hàng thành 320, còn hai mã thiếu đối ứng. Xem [reconcile.js](frontend/src/features/workshops/reconcile.js). Nếu dữ liệu thật có mã trùng, xác định khóa ghép hoặc báo trùng trước khi tạo Map.

<a id="rg14"></a>
## 14. Đưa RealGrid vào một trang React của dự án

### Đường ngắn nhất để thêm một bảng

1. Xem [BaseRealGrid.jsx](frontend/src/realgrid/components/BaseRealGrid.jsx) và [useRealGrid.js](frontend/src/realgrid/hooks/useRealGrid.js). Component chung đã lo CSS sáng/tối, kết nối provider, resize và cleanup.
2. Tạo file fields và columns ở module nghiệp vụ. Giữ các mảng cố định ngoài component. Nếu cần lookup từ API, dựng columns bằng `useMemo` với dependency phù hợp.
3. Viết `configure(grid, provider)` cho option và callback. Hàm này chạy trước khi nạp rows. Dùng `onLoad` cho thao tác cần có dữ liệu như chọn dòng đầu hoặc tạo save point.
4. Giữ tham chiếu `rows`, `configure` và `onLoad` ổn định qua các render không liên quan. Hook của dự án có thể khởi tạo lại grid hoặc gọi lại `setRows` khi các dependency thay đổi. Kiểm tra thay đổi đó có làm mất bản nháp không.
5. Thêm route, mục điều hướng trong [Shell.jsx](frontend/src/layouts/Shell.jsx), liên kết tới bài học và kiểm thử trên trình duyệt.

Ví dụ đặt file ở `frontend/src/features/products/pages/QuickStock.jsx` và truyền prop `rows` là mảng sản phẩm từ API. Đây là component dùng wrapper của dự án.

```jsx
import BaseRealGrid from '../../../realgrid/components/BaseRealGrid'

const fields = [
  { fieldName: 'id', dataType: 'number' },
  { fieldName: 'sku' },
  { fieldName: 'stockQuantity', dataType: 'number' },
]
const columns = [
  { name: 'sku', fieldName: 'sku', width: 180, header: { text: 'Mã hàng' } },
  { name: 'stockQuantity', fieldName: 'stockQuantity', width: 130,
    header: { text: 'Tồn kho' }, numberFormat: '#,##0' },
]
function configure(grid) {
  grid.setCheckBar({ visible: true })
  grid.setStateBar({ visible: false })
  grid.setFixedOptions({ colCount: 1 })
}

export default function QuickStock({ rows }) {
  return <BaseRealGrid label="Tồn kho nhanh" fields={fields} columns={columns}
    rows={rows} configure={configure} />
}
```

Nếu mục tiêu là tạo ví dụ học độc lập, dùng cấu trúc [Workshop.jsx](frontend/src/features/workshops/Workshop.jsx) và [catalog.js](frontend/src/features/workshops/catalog.js). Các file workshop xuất hàm `setup` nhận instance đã khởi tạo. Nút sao chép ở workshop lấy hàm setup. Tab Mã nguồn ở [Trung tâm học tập](http://localhost:5173/learn) cung cấp component Demo.jsx riêng.

### Lưu bố cục qua lần tải trang

Mở [Bố cục cá nhân](http://localhost:5173/workshops/personal). Đổi thứ tự, kéo độ rộng, ẩn Giá, lọc Thiết bị, lưu rồi tải lại. Phải còn hai dòng. Đọc [personal.js](frontend/src/features/workshops/personal.js) theo bốn bước dưới đây.

1. Đọc thứ tự tên cột bằng `getColumnNames(true, false)`. Lấy `width` và `visible` của mỗi cột.
2. Lưu tên filter đang bật qua `getActiveColumnFilters`. Tạo khóa storage có tên màn hình và phiên bản schema.
3. Khi khôi phục, xác minh tên cột, số cột, độ rộng và tên filter còn hợp lệ. Nếu JSON hỏng, dùng mặc định.
4. Áp dụng layout, thuộc tính từng cột, sau cùng là filter. Tách nút Xóa cấu hình đã lưu với nút Đặt lại phiên thực hành.

Với tiêu đề nhiều tầng, đọc thêm `saveColumnLayout()` để giữ cấu trúc nhóm. Mảng phẳng của ví dụ trên phù hợp với trang không có nhóm tiêu đề.

<a id="rg15"></a>
## 15. Kiểm thử, tra lỗi và tự đánh giá

### Chẩn đoán từ triệu chứng

| Triệu chứng | Kiểm tra đầu tiên |
| --- | --- |
| Vùng bảng trắng | Kích thước `div`, CSS, license đúng domain, lỗi lúc khởi tạo |
| Có tiêu đề nhưng ô trống | Tên field trong JSON, thứ tự setFields → setColumns → setRows |
| Cột mới không xuất hiện | Layout đang áp dụng và thuộc tính visible |
| Số sắp xếp sai | Kiểu `number` và giá trị thực có phải số hay đang là chuỗi đã format |
| Sửa đúng dòng nhưng gửi sai ID | Có dùng itemIndex để đọc provider sau khi sort không? |
| Bấm Lưu thiếu giá trị cuối | Commit editor trước khi gọi getAllStateRows |
| Sửa xong bị quay lại dữ liệu cũ | `setRows` do render lại, refetch hoặc response cũ về sau |
| Không mở được editor | editable ở grid, cột, styleCallback, onShowEditor và loại field |
| Dropdown giữ giá trị cũ | Kiểm tra lại trường con sau khi đổi cha, theo dõi cả onRowUpdated |
| Tổng không bằng toàn hệ thống | Phạm vi filter, trang server và phần dữ liệu đã nạp |
| Undo không chạy | Provider có bật lịch sử không? Có nạp lại dữ liệu hoặc xóa command stack không? |
| Hai bảng chọn qua lại liên tục | So sánh dataRow đích trước khi gọi setCurrent |
| Bảng nhân đôi khi đổi route | Kiểm tra cleanup, observer, listener và dependency của effect |
| Không sao chép hoặc tải được tệp | Quyền trình duyệt, thao tác người dùng, JSZip và lỗi console |

### Tự kiểm tra bằng Chrome

Build JAR bằng `mvn verify` trong backend, kiểm tra JDK 21 trên PATH rồi chạy các lệnh sau trong thư mục frontend.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run e2e -- workshops.spec.js advanced.spec.js
```

Bộ Playwright dùng Chrome và hệ thống thử nghiệm riêng ở cổng 5174, 18080. Test cần RealGrid có thể bị bỏ qua nếu thiếu license. Xem số test thực sự chạy. [advanced.spec.js](frontend/e2e/advanced.spec.js) kiểm tra các hành vi như thay tháng, điền xuống, sửa ô đối soát, tải file và xác thực SKU. `node.testGrid` trong các test chỉ được gắn ở mode test.

### Bài cuối khóa

Tạo một trang báo giá có sản phẩm, số lượng, đơn giá, giảm giá và thành tiền. Tự kiểm theo danh sách sau.

- [ ] ID chỉ lưu trong provider. Sau khi sắp xếp giá, chọn hai dòng vẫn lấy đúng hai ID.
- [ ] Số lượng là số nguyên dương, mức giảm từ 0 đến 100. Thành tiền chỉ đọc.
- [ ] Ba sản phẩm giá 150.000, giảm 10% phải còn 405.000. Footer cập nhật khi sửa.
- [ ] Thêm rồi xóa một dòng mới không tạo yêu cầu xóa ID trên server.
- [ ] Khi API báo lỗi, bản nháp vẫn còn. Khi thành công, nhận ID thật cho dòng mới.
- [ ] Người dùng có thể hủy thay đổi, lưu bố cục và xuất đúng phạm vi dữ liệu.
- [ ] Chuyển trang rồi quay lại chỉ thấy một grid và mỗi thao tác chỉ phát một chuỗi callback.

Bắt đầu với [quote.js](frontend/src/features/workshops/quote.js), tham khảo [bộ thu thập thay đổi kho](frontend/src/features/inventory/schemas/stock.js) và tự định nghĩa DTO báo giá. Đây là bài tập mở rộng. API kho chỉ nhận dữ liệu kho.

### Tra cứu tiếp

- [Danh sách 141 bài học](spec/curriculum.md) và [19 trang thực hành](docs/learning/workshops.md) giúp tìm ví dụ theo chủ đề.
- [GridBase](https://docs.realgrid.com/en/refs/Class/GridBase), [GridView](https://docs.realgrid.com/refs/Class/GridView), [LocalDataProvider](https://docs.realgrid.com/en/refs/Class/LocalDataProvider.en) và [DataColumn](https://docs.realgrid.com/en/refs/Interface/DataColumn) dùng để tra chữ ký API.
- Sau khi cài package, tìm tên callback trong `frontend/node_modules/realgrid/dist/main.d.ts`. Khi cần biết dữ liệu thực sự nhận được, đặt breakpoint trong handler rồi thử cả thao tác tay lẫn gọi API.
