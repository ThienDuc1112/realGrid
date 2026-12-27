export default function setup(grid,data,report){
  data.setFields([{fieldName:'name'},{fieldName:'qty',dataType:'number'}])
  grid.setColumns([{name:'name',fieldName:'name',width:215,header:{text:'Thiết bị'}},
    {name:'qty',fieldName:'qty',width:160,header:{text:'Số lượng'},editor:{type:'number',integerOnly:true}}])
  grid.setColumnFilters('qty',[{name:'Từ 10',criteria:'value >= 10'}])
  grid.setCheckBar({visible:true})
  grid.setStateBar({visible:true})
  grid.setEditOptions({editable:true,commitByCell:true})
  data.setRows([['Màn hình',7],['Chuột',15],['Bàn phím',12],['Tai nghe',8]])
  const lines=[]
  let sequence=0,paused=false
  function log(event,detail=''){
    if(paused) return
    lines.unshift(++sequence+' · '+event+' · '+detail)
    if(lines.length>60) lines.pop()
    report([...lines])
  }
  const describe=index=>index.column+' · itemIndex '+index.itemIndex+' · dataRow '+index.dataRow
  // Giữ nguyên giá trị trả về bắt buộc của các callback điều khiển chỉnh sửa.
  grid.onCellClicked=(_,cell)=>log('onCellClicked',describe(cell))
  grid.onCellDblClicked=(_,cell)=>log('onCellDblClicked',describe(cell))
  grid.onCurrentChanged=(_,index)=>log('onCurrentChanged',describe(index))
  grid.onCurrentRowChanged=(_,old,row)=>log('onCurrentRowChanged',old+' → '+row)
  grid.onShowEditor=(_,index)=>{log('onShowEditor',describe(index));return true}
  grid.onEditCommit=(_,index,old,value)=>{log('onEditCommit',old+' → '+value);return true}
  grid.onCellEdited=(_,item,row,field)=>log('onCellEdited','dòng '+row+', trường '+field)
  grid.onHideEditor=(_,index)=>log('onHideEditor',describe(index))
  grid.onEditCanceled=(_,index)=>log('onEditCanceled',describe(index))
  grid.onRowsPasted=(_,items)=>log('onRowsPasted',items.length+' dòng')
  grid.onSortingChanged=()=>log('onSortingChanged',grid.getValue(0,'name'))
  grid.onFilteringChanged=()=>log('onFilteringChanged',grid.getItemCount()+' dòng')
  grid.onItemChecked=(_,i,flag)=>log('onItemChecked',i+' · '+flag)
  // Editor ghi cả dòng, setValue thay đổi một trường.
  data.onRowUpdated=(_,row)=>log('onRowUpdated','dòng '+row)
  data.onValueChanged=(_,row,field)=>log('onValueChanged',row+' · '+data.getValue(row,field))
  data.onRowStateChanged=(_,row)=>log('onRowStateChanged',data.getRowState(row))
  report('Nhật ký giữ 60 sự kiện gần nhất, mới nhất ở trên.')
  return {
    'Xóa nhật ký':()=>{lines.length=0;sequence=0;report('Nhật ký trống.')},
    'Tạm dừng / tiếp tục':()=>{paused=!paused;report(paused?'Tạm dừng ghi sự kiện.':lines.length?[...lines]:'Đã tiếp tục.')},
    'Sửa qua provider':()=>{grid.commit();data.setValue(0,'qty',data.getValue(0,'qty')+1)},
    'Lọc từ 10':()=>grid.activateColumnFilters('qty','Từ 10',true),
  }
}
