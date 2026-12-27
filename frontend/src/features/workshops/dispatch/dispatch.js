export default function setup(grid, data, report) {
  const fields=['code','address','qty','stock','paid']
  data.setFields(fields.map((fieldName,i)=>({fieldName,dataType:['text','text','number','number','boolean'][i]})))
  grid.setColumns(fields.map((name,i)=>({
    name,fieldName:name,header:{text:['Mã đơn','Nơi nhận','Cần giao','Tồn kho','Thanh toán'][i]},
    width:i===1?190:135,booleanFormat:i===4?'Chờ tiền:Đã thu':undefined,
    styleCallback:i===3?(_,cell)=>cell.value<grid.getValue(cell.index.itemIndex,'qty')?'ws-short':undefined:undefined,
  })))
  data.setRows([
    ['DH-01','Hà Nội',5,8,true],['DH-02','Huế',7,2,true],['DH-03','Đà Nẵng',4,4,false],
    ['DH-04','Cần Thơ',1,5,true],['DH-05','Đà Lạt',8,8,true],['DH-06','Nha Trang',3,0,false],
  ])
  // Dùng dataRow để tra dữ liệu gốc ngay cả sau khi sort.
  const eligible=(_,item)=>{
    const row=item.dataRow
    return row>=0 && data.getValue(row,'paid') && data.getValue(row,'stock')>=data.getValue(row,'qty')
  }
  const summarize=()=>{
    const ids=grid.getCheckedRows(true).map(row=>data.getValue(row,'code'))
    report(ids.length?'Sẵn sàng giao · '+ids.join(', '):'Chỉ đơn đã thu tiền và đủ hàng mới chọn được.')
  }
  function mode(exclusive) {
    grid.checkAll(false)
    grid.setCheckBar({visible:true,exclusive,showAll:!exclusive,checkableOnly:true,headThreeStates:true})
    grid.setCheckableCallback(eligible,true)
    summarize()
  }
  grid.onItemChecked=grid.onItemsChecked=grid.onItemAllChecked=summarize
  mode(false)
  return {
    'Chọn tất cả đủ điều kiện':()=>{mode(false);grid.checkAll(true,true,true,true);summarize()},
    'Chọn một':()=>mode(true),'Chọn nhiều':()=>mode(false),
    'Bỏ chọn':()=>{grid.checkAll(false);summarize()},
  }
}
