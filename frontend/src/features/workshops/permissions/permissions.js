export default function setup(grid,data,report) {
  const rights={read:'Xem',add:'Thêm',edit:'Sửa',remove:'Xóa',exportFile:'Xuất'}
  const names=Object.keys(rights)
  data.setFields([{fieldName:'role'},...names.map(fieldName=>({fieldName,dataType:'boolean'}))])
  grid.setColumns([{name:'role',fieldName:'role',header:{text:'Vai trò'},width:170,editable:false},
    ...names.map(name=>({name,fieldName:name,header:{text:rights[name]},width:95,
      renderer:{type:'check',editable:true},editable:true}))])
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setPasteOptions({enabled:false})
  data.setRows([['Quản lý',true,true,true,true,true],['Thu ngân',true,true,false,false,false],
    ['Kho',true,false,true,false,true],['Khách',true,false,false,false,false]])
  grid.setCurrent({itemIndex:0,column:'read'})
  function toggle(rows,fields){
    grid.commit()
    const enable=!rows.every(row=>fields.every(name=>data.getValue(row,name)))
    data.beginUpdate()
    try {for(const row of rows) for(const name of fields) data.setValue(row,name,enable)}
    finally {data.endUpdate()}
    report((enable?'Bật':'Tắt')+' · '+rows.length+' vai trò × '+fields.length+' quyền')
  }
  return {'Đảo cả dòng':()=>{
    const row=grid.getCurrent().dataRow
    if(row>=0) toggle([row],names)
  },...Object.fromEntries(names.map(name=>['Cột '+rights[name],()=>toggle(Array.from({length:data.getRowCount()},(_,i)=>i),[name])]))}
}
