export default function setup(grid, data, report) {
  const months=['m1','m2','m3','m4','m5','m6']
  data.setFields([{fieldName:'product'},...months.map(fieldName=>({fieldName,dataType:'number'}))])
  grid.setColumns([
    {name:'product',fieldName:'product',header:{text:'Sản phẩm'},editable:false,width:155},
    // Một cột series đọc cả dải field theo đúng thứ tự setFields.
    ...['sparkline','sparkcolumn'].map((type,i)=>({
      name:type,type:'series',fieldNames:'m1..m6',renderer:{type},width:185,
      header:{text:i?'Số bán từng tháng':'Xu hướng 6 tháng'},editable:false,
    })),
    {name:'progress',fieldName:'m6',width:155,editable:false,header:{text:'Tháng 6 / 100'},
      renderer:{type:'bar',minimum:0,maximum:100,showLabel:true}},
    ...months.map((name,i)=>({name,fieldName:name,header:{text:'T'+(i+1)},width:68,
      editable:true,visible:false,editor:{type:'number',integerOnly:true}})),
  ])
  grid.setDisplayOptions({rowHeight:48})
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.onValidateColumn=(_,col,adding,v)=>{
    if(!Number.isInteger(v)||v<0||v>100) return {level:'error',message:'Nhập số nguyên từ 0 đến 100'}
  }
  data.setRows([
    ['Đèn bàn',10,32,25,43,58,76],['Bàn gỗ',80,50,40,45,20,12],['Kệ sách',30,55,60,52,37,40],
    ['Ghế xoay',19,45,20,58,27,66],['Tủ hồ sơ',71,32,41,56,72,90],['Thảm',15,11,21,39,32,54],
  ])
  const show=visible=>{
    grid.commit()
    for(const name of months) grid.setColumnProperty(name,'visible',visible)
    report(visible?'Cuộn sang phải để sửa T1 đến T6.':'Đã ẩn dữ liệu chi tiết.')
  }
  return {'Mở sáu tháng':()=>show(true),'Ẩn chi tiết':()=>show(false)}
}
