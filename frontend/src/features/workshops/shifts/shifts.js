export default function setup(grid, data, report) {
  const names=['shift','staff','zone','start','end','job']
  data.setFields(names.map(fieldName=>({fieldName})))
  grid.setColumns(names.map((name,i)=>({
    name,fieldName:name,width:i===5?210:135,
    header:{text:['Ca','Nhân viên','Khu vực','Bắt đầu','Kết thúc','Công việc'][i]},
    mergeRule:i===0?{criteria:'value'}:undefined,
  })))
  const grouped=['shift','staff',{name:'assignment',header:{text:'Phân công'},items:[
    'zone',{name:'time',header:{text:'Thời gian'},items:['start','end']},'job',
  ]}]
  grid.setColumnLayout(grouped)
  grid.setFixedOptions({colCount:2})
  const teams=['An','Bảo','Chi','Diệp','Giang','Hà','Huy','Khánh','Lan','Mai','Nam','Oanh']
  data.setRows(['A · Sáng','B · Chiều','C · Tối'].flatMap((shift,i)=>
    ['Cửa 1','Cửa 2','Sảnh','Kho'].map((zone,j)=>[
      shift,teams[i+3*j],zone,['06:00','12:00','18:00'][i],['12:00','18:00','24:00'][i],
      ['Kiểm vé','Đón khách','Hướng dẫn','Nhập hàng'][j],
    ])))
  grid.onCellClicked=(_,cell)=>{
    if(cell.dataRow>=0) report(grid.getValue(cell.itemIndex,'shift')+' · '+grid.getMergedItems(cell.itemIndex,'shift',true,true).length+' dòng liên tiếp')
  }
  return {
    'Xếp theo nhân viên':()=>grid.orderBy(['staff'],['ascending']),
    'Xếp theo ca':()=>grid.orderBy(['shift','staff'],['ascending','ascending']),
    'Tiêu đề phẳng':()=>grid.setColumnLayout(names),
    'Tiêu đề nhiều tầng':()=>grid.setColumnLayout(grouped),
    'Bỏ cố định':()=>grid.setFixedOptions({colCount:0}),
    'Cố định 2 cột':()=>grid.setFixedOptions({colCount:2}),
  }
}
