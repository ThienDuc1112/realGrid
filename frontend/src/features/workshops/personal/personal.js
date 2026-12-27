export default function setup(grid,data,report){
  const key='realgrid.workshop.personal.v1'
  const names=['code','product','group','qty','price']
  const groups=['Văn phòng','Thiết bị']
  data.setFields(names.map((fieldName,i)=>({fieldName,dataType:i>=3?'number':'text'})))
  grid.setColumns(names.map((name,i)=>({name,fieldName:name,width:145,
    header:{text:['Mã','Sản phẩm','Nhóm','Số lượng','Giá'][i]},numberFormat:i>=3?'#,##0':undefined})))
  data.setRows([['SP01','Bút','Văn phòng',5,12000],['SP02','Chuột','Thiết bị',8,180000],
    ['SP03','Giấy','Văn phòng',20,85000],['SP04','Màn hình','Thiết bị',4,2900000]])
  grid.setColumnFilters('group',groups.map(name=>({name,criteria:"value = '"+name+"'"})))
  function filters(list){
    grid.activateColumnFilters('group',groups,false)
    if(list.length) grid.activateColumnFilters('group',list,true)
  }
  function read(){
    const columns=grid.getColumnNames(true,false).map(name=>{
      const col=grid.columnByName(name)
      return {name,width:col.width,visible:col.visible!==false}
    })
    return {columns,active:grid.getActiveColumnFilters('group').map(f=>f.name)}
  }
  const initial=read()
  function apply({columns,active}){
    // Chỉ nạp lại đúng schema của ví dụ, không chạy biểu thức từ localStorage.
    if(!Array.isArray(columns)||columns.length!==names.length||!names.every(n=>columns.some(c=>c.name===n))
      ||!columns.every(c=>Number.isFinite(c.width)&&c.width>0&&c.width<=3000&&typeof c.visible==='boolean')
      ||!columns.some(c=>c.visible)||!Array.isArray(active)||!active.every(s=>groups.includes(s))) throw new Error()
    grid.setColumnLayout(columns.map(c=>c.name))
    for(const c of columns){
      grid.setColumnProperty(c.name,'width',c.width)
      grid.setColumnProperty(c.name,'visible',c.visible)
    }
    filters(active)
  }
  function restore(){
    try{
      const saved=localStorage.getItem(key)
      if(!saved) return report('Chưa lưu bố cục. Chỉ trang này lưu cấu hình sau khi tải lại.')
      apply(JSON.parse(saved))
      report('Đã khôi phục bố cục và bộ lọc.')
    } catch {apply(initial);report('Bố cục không hợp lệ. Đã dùng mặc định.')}
  }
  restore()
  return {
    'Lọc thiết bị':()=>filters(['Thiết bị']),
    'Bỏ lọc':()=>filters([]),
    'Ẩn / hiện giá':()=>grid.setColumnProperty('price','visible',!grid.columnByName('price').visible),
    'Lưu bố cục':()=>{
      try{localStorage.setItem(key,JSON.stringify(read()));report('Đã lưu trên trình duyệt này.')}
      catch{report('Trình duyệt không cho phép lưu.')}
    },
    'Khôi phục':restore,
    'Xóa cấu hình':()=>{localStorage.removeItem(key);apply(initial);report('Đã xóa bố cục đã lưu.')},
  }
}
