export default function setup(grid,data,report,second,{signal}){
  data.setFields([{fieldName:'sku'},{fieldName:'stock',dataType:'number'},{fieldName:'reserved',dataType:'number'}])
  grid.setColumns(['sku','stock','reserved'].map((name,i)=>({name,fieldName:name,width:170,
    header:{text:['SKU','Tồn','Giữ chỗ'][i]},editor:i?{type:'number',integerOnly:true}:{type:'text',maxLength:64}})))
  grid.setEditOptions({editable:true,commitByCell:true,showErrorIcon:true})
  grid.setPasteOptions({enabled:false})
  data.setRows([['SKU-00001',10,3],['SKU-00002',14,5],['DEMO-404',7,1]])
  function error(message){report(message);return {level:'error',message}}
  grid.onValidateColumn=(_,col,adding,value)=>{
    if(col.name==='sku'){
      if(!String(value??'').trim()) return error('SKU không được để trống.')
    }else if(!Number.isSafeInteger(value)||value<0) return error('Số lượng phải là số nguyên không âm.')
  }
  grid.onValidateRow=(_,item,row,adding,values)=>{
    if(values.reserved>values.stock) return error('Giữ chỗ không được lớn hơn tồn.')
  }
  // Đối chiếu toàn bộ provider để tìm trùng kể cả sau khi sắp xếp.
  function local(){
    grid.commit()
    const codes=data.getJsonRows().map(r=>r.sku.trim().toUpperCase())
    const duplicate=codes.find((sku,i)=>codes.indexOf(sku)!==i)
    if(duplicate){report('SKU trùng · '+duplicate);return}
    report('Dữ liệu cục bộ hợp lệ.')
    return codes
  }
  let revision=0
  data.onRowUpdated=data.onValueChanged=()=>{revision++;report('Dữ liệu đã đổi. Hãy kiểm tra lại.')}
  async function remote(){
    const codes=local()
    if(!codes) return
    const request=++revision
    report('Đang đối chiếu SKU với API…')
    async function exists(sku){
      const base=import.meta.env.VITE_API_URL||'/api'
      for(let page=0;;page++){
        const params=new URLSearchParams({keyword:sku,page,size:100})
        const response=await fetch(base+'/products?'+params,{signal})
        if(!response.ok) throw new Error()
        const result=await response.json()
        if(result.content.some(product=>product.sku.toUpperCase()===sku)) return true
        if(page+1>=result.totalPages) return false
      }
    }
    try{
      const found=await Promise.all(codes.map(exists))
      if(request!==revision||signal.aborted) return
      const missing=codes.filter((_,i)=>!found[i])
      report(missing.length?'Không có trên API · '+missing.join(', '):'API xác nhận đủ '+codes.length+' SKU.')
    }catch{if(!signal.aborted&&request===revision) report('Không truy vấn được API. Kiểm tra backend rồi thử lại.')}
  }
  return {'Kiểm tra cục bộ':local,'Kiểm tra với API':remote,
    'Tạo SKU trùng':()=>{grid.commit();data.setValue(2,'sku',data.getValue(0,'sku'));local()}}
}
