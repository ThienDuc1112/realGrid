export default function setup(grid, data, report) {
  const rooms={'Hà Nội':['Sen','Trúc','Mai'],'Đà Nẵng':['Biển','Sông'],'Đà Lạt':['Thông','Mây']}
  const equipment=['Máy chiếu','Micro','Bảng viết']
  data.setFields([
    {fieldName:'office'},{fieldName:'room'},{fieldName:'gear'},
    {fieldName:'day',dataType:'datetime'},{fieldName:'note'},
  ])
  grid.setColumns([
    {name:'office',fieldName:'office',header:{text:'Chi nhánh'},width:135,
      editor:{type:'dropdown',dropDownWhenClick:true,values:Object.keys(rooms),textReadOnly:true,commitOnSelect:true}},
    {name:'room',fieldName:'room',header:{text:'Phòng họp'},width:145,
      editor:{type:'dropdown',dropDownWhenClick:true,textReadOnly:true,commitOnSelect:true,
        listCallback:(view,index)=>{
          const office=data.getValue(index.dataRow,'office')
          return {list:rooms[office].map(value=>({value,label:value}))}
        }}},
    {name:'gear',fieldName:'gear',header:{text:'Thiết bị'},width:220,
      editor:{type:'checklist',dropDownWhenClick:true,values:equipment,separator:',',showButtons:true,
        acceptText:'Áp dụng',cancelText:'Huỷ',allCheckText:'Tất cả',showAllCheck:true}},
    {name:'day',fieldName:'day',header:{text:'Ngày họp'},width:150,datetimeFormat:'dd/MM/yyyy',
      editor:{type:'date',dropDownWhenClick:true,commitOnSelect:true,startWeek:1,showToday:false,yearMonthDisplayFormat:'MM/yyyy',
        saveLabel:'Lưu ngày',cancelLabel:'Huỷ',deleteLabel:'Xoá ngày',
        weekDays:['CN','T2','T3','T4','T5','T6','T7']}},
    {name:'note',fieldName:'note',header:{text:'Ghi chú'},width:200,editor:{type:'text',maxLength:45}},
  ].map(column=>({...column,editButtonVisibility:'always'})))
  grid.setStateBar({visible:true})
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setPasteOptions({enabled:false})
  data.setRows([
    ['Hà Nội','Sen','Micro',new Date(2027,0,4),'Họp nhóm'],
    ['Đà Nẵng','Biển','Máy chiếu,Micro',new Date(2027,0,5),'Giới thiệu dự án'],
    ['Đà Lạt','Mây','Bảng viết',new Date(2027,0,6),'Lập kế hoạch'],
    ['Hà Nội','Mai','Máy chiếu',new Date(2027,0,7),'Đào tạo'],
  ])
  data.onRowUpdated=data.onValueChanged=(_,row)=>{
    const office=data.getValue(row,'office')
    // Không giữ mã phòng cũ khi chi nhánh thay đổi.
    if(!rooms[office].includes(data.getValue(row,'room'))) data.setValue(row,'room',rooms[office][0])
    report(office+' · '+data.getValue(row,'room')+' · '+(data.getValue(row,'gear')||'Không cần thiết bị'))
  }
  return {
    'Đổi lịch đầu sang Đà Nẵng':()=>{grid.commit();data.setValue(0,'office','Đà Nẵng')},
    'Xem dòng đã sửa':()=>{grid.commit();report('Số lịch thay đổi · '+data.getAllStateRows().updated.length)},
  }
}
