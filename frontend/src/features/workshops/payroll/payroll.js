export default function setup(grid,data,report) {
  const parts=[
    ['base','Lương cơ bản',1],['extra','Phụ cấp',1],['deduct','Khấu trừ',-1],['bonus','Thưởng quý',1],
  ]
  const rows=[
    ['An',12000000,600000,300000,1500000],['Bình',16000000,800000,500000,2000000],
    ['Chi',10500000,500000,200000,900000],['Dũng',13500000,650000,400000,1300000],
  ]
  let bonus=false
  function rebuild(includeBonus,initial=false){
    // Giữ các giá trị nhập trước khi thay schema và cột tính toán.
    if(!initial){
      grid.commit()
      rows.forEach((row,i)=>parts.forEach(([name],j)=>{row[j+1]=data.getValue(i,name)}))
      grid.setColumns([])
      data.clearRows()
    }
    bonus=includeBonus
    const active=parts.filter(([key])=>bonus||key!=='bonus')
    data.setFields([{fieldName:'staff'},...parts.map(([fieldName])=>({fieldName,dataType:'number'})),
      {fieldName:'net',dataType:'number',valueCallback:(_,row,field,keys,values)=>
        active.reduce((sum,[key,,sign])=>sum+sign*values[keys.indexOf(key)],0)}])
    grid.setColumns([['staff','Nhân viên'],...active,['net','Thực nhận (₫)']].map(([name,text])=>({
      name,fieldName:name,header:{text},width:146,editable:active.some(([key])=>key===name),
      editor:{type:'number',integerOnly:true},numberFormat:'#,##0',
      footer:name==='staff'?{text:'Tổng'}:{expression:'sum',numberFormat:'#,##0'},
    })))
    data.setRows(rows.map(row=>row.slice()))
    report(bonus?'Đã cộng thưởng quý.':'Thực nhận = lương cơ bản + phụ cấp − khấu trừ.')
  }
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setPasteOptions({enabled:false})
  grid.setFooter({visible:true})
  grid.onValidateColumn=(_,col,adding,v)=>{
    if(!Number.isSafeInteger(v)||v<0) return {level:'error',message:'Nhập số nguyên không âm'}
  }
  rebuild(false,true)
  return {'Bật / tắt thưởng quý':()=>rebuild(!bonus),'Tổng thực nhận':()=>{
    grid.commit()
    report(grid.getSummary('net','sum').toLocaleString('vi-VN')+' ₫')
  }}
}
