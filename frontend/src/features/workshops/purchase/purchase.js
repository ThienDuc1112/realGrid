export default function setup(grid,data,report) {
  const suppliers={
    'Sao Mai':{'Văn phòng':{'Bút':['Hộp',45000],'Giấy':['Ram',80000]},'Nội thất':{'Ghế':['Chiếc',410000]}},
    'Minh An':{'Thiết bị':{'Chuột':['Chiếc',120000],'Bàn phím':['Bộ',350000]},'Phụ kiện':{'Cáp USB':['Sợi',50000],'Đế laptop':['Chiếc',170000]}},
  }
  const keys=['vendor','category','item','unit','price','qty']
  const read=(row,name)=>data.getValue(row,name)
  const choices=(name,row)=>{
    if(name==='vendor') return suppliers
    const groups=suppliers[read(row,'vendor')]
    return name==='category'?groups:groups[read(row,'category')]
  }
  data.setFields([...keys.map((fieldName,i)=>({fieldName,dataType:i>=4?'number':'text'})),
    {fieldName:'total',dataType:'number',valueExpression:"values['qty'] * values['price']"}])
  grid.setColumns([...keys,'total'].map((name,i)=>({
    name,fieldName:name,width:142,header:{text:['Nhà cung cấp','Nhóm','Mặt hàng','Đơn vị','Đơn giá','Số lượng','Thành tiền'][i]},
    editable:i<3||name==='qty',numberFormat:i>=4?'#,##0':undefined,
    editor:i<3?{type:'dropdown',dropDownWhenClick:true,commitOnSelect:true,textReadOnly:true,
      listCallback:(_,index)=>({list:Object.keys(choices(name,index.dataRow)).map(value=>({value,label:value}))})}
      :{type:'number',integerOnly:true},
  })))
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setPasteOptions({enabled:false})
  grid.onValidateColumn=(_,col,adding,v)=>{
    if(col.name==='qty' && (!Number.isInteger(v)||v<1)) return {level:'error',message:'Số lượng phải dương'}
  }
  data.setRows([['Sao Mai','Văn phòng','Bút','Hộp',45000,3],['Minh An','Phụ kiện','Cáp USB','Sợi',50000,5]])
  // Cập nhật lần lượt từ cha đến con. Chặn callback lồng khi setValue.
  let syncing=false
  function refresh(_,row){
    if(syncing) return
    syncing=true
    try{
      for(const name of ['category','item']){
        const options=Object.keys(choices(name,row))
        if(!options.includes(read(row,name))) data.setValue(row,name,options[0])
      }
      const [unit,price]=choices('item',row)[read(row,'item')]
      data.setValue(row,'unit',unit)
      data.setValue(row,'price',price)
      report(read(row,'item')+' · '+price.toLocaleString('vi-VN')+' ₫ / '+unit)
    } finally {syncing=false}
  }
  data.onRowUpdated=data.onValueChanged=refresh
  return {'Đổi nhà cung cấp đầu':()=>{
    grid.commit()
    data.setValue(0,'vendor',read(0,'vendor')==='Sao Mai'?'Minh An':'Sao Mai')
  }}
}
