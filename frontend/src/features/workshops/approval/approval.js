export default function setup(grid,data,report){
  data.setFields([{fieldName:'code'},{fieldName:'note'},{fieldName:'status'}])
  const state=row=>data.getValue(row,'status')
  grid.setColumns([
    {name:'code',fieldName:'code',header:{text:'Phiếu'},width:135,editable:false,button:'action',buttonVisibility:'always'},
    {name:'note',fieldName:'note',header:{text:'Nội dung'},width:250,
      styleCallback:(_,cell)=>({editable:state(cell.index.dataRow)==='Nháp'})},
    {name:'status',fieldName:'status',header:{text:'Trạng thái'},width:165,editable:false,
      styleCallback:(_,cell)=>cell.value==='Đã duyệt'?'ws-match':undefined},
  ])
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setPasteOptions({enabled:false})
  data.setRows([['P01','Mua màn hình','Nháp'],['P02','Đặt vé tàu','Chờ duyệt'],['P03','Gia hạn dịch vụ','Đã duyệt']])
  grid.onShowEditor=(_,index)=>state(index.dataRow)==='Nháp'
  const transitions={'Gửi duyệt':['Nháp','Chờ duyệt'],'Duyệt':['Chờ duyệt','Đã duyệt'],'Trả về nháp':['Chờ duyệt','Nháp']}
  function change(row,label){
    if(row==null||row<0) return report('Chọn phiếu trước.')
    grid.commit()
    const [from,to]=transitions[label]
    if(state(row)!==from) return report('Thao tác này chỉ dành cho phiếu '+from+'.')
    data.setValue(row,'status',to)
    grid.refresh()
    report(data.getValue(row,'code')+' · '+to)
  }
  grid.setContextMenu(Object.keys(transitions).map(label=>({label})))
  grid.onContextMenuItemClicked=(_,item,click)=>change(click.dataRow,item.label)
  grid.onCellButtonClicked=(_,index)=>change(index.dataRow,'Gửi duyệt')
  grid.setCurrent({itemIndex:0,column:'note'})
  return Object.fromEntries(Object.keys(transitions).map(label=>[label,()=>change(grid.getCurrent().dataRow,label)]))
}
