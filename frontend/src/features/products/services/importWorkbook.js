import { productInput } from '../schemas/product'

const headers = {
  sku:['sku'], productName:['productname','tên sản phẩm'], price:['price','giá bán (₫)'],
  cost:['cost','giá vốn (₫)'], categoryId:['categoryid','mã danh mục'], brandId:['brandid','mã thương hiệu'],
  active:['active','đang bán'],
}

async function xml(file) {
  if (!file) throw new Error('Thiếu sheet1.xml')
  const text=await new Promise((resolve,reject)=>{
    const stream=file.internalStream('string')
    let content=''
    stream.on('data',part=>{
      content+=part
      if (content.length>3000000) {
        stream.pause()
        reject(new Error('Nội dung bảng tính quá lớn'))
      }
    }).on('error',reject).on('end',()=>resolve(content)).resume()
  })
  if (/<!DOCTYPE/i.test(text)) throw new Error('XML không hợp lệ')
  const doc=new DOMParser().parseFromString(text,'application/xml')
  if (doc.querySelector('parsererror')) throw new Error('XML không hợp lệ')
  return doc
}

export async function readWorkbook(file) {
  if (file.size>2000000) throw new Error('Chỉ nhận file XLSX dưới 2 MB')
  const {default: JSZip}=await import('jszip')
  const zip=await JSZip.loadAsync(await file.arrayBuffer())
  const shared=zip.file('xl/sharedStrings.xml')
  const strings=shared ? Array.from((await xml(shared)).querySelectorAll('si'),node=>node.textContent) : []
  const sheet=await xml(zip.file('xl/worksheets/sheet1.xml'))
  const rows=Array.from(sheet.querySelectorAll('sheetData row'),node=>{
    const data={}
    for (const cell of node.querySelectorAll('c')) {
      if (cell.querySelector('f')) throw new Error('Chỉ nhận giá trị, không nhận công thức')
      const column=cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0]
      const text=cell.textContent.trim()
      if (column) data[column]=cell.getAttribute('t')==='s'?strings[Number(text)]?.trim():text
    }
    return {data,line:node.getAttribute('r')}
  })
  const first=rows.shift()
  if (!first || !rows.length || rows.length>200) throw new Error('Cần tiêu đề và 1–200 dòng sản phẩm')
  const mapping=Object.fromEntries(Object.entries(headers).map(([field,names])=>{
    const found=Object.keys(first.data).find(key=>names.includes(first.data[key]?.toLowerCase()))
    if (!found) throw new Error('Thiếu cột '+field)
    return [field,found]
  }))
  const seen=new Set()
  return rows.map(({data,line})=>{
    const values=Object.fromEntries(Object.entries(mapping).map(([field,key])=>[field,data[key]]))
    for (const field of ['price','cost','categoryId','brandId']) values[field]=values[field]?Number(values[field]):NaN
    values.active=({'1':true,'0':false,true:true,false:false,'có':true,'không':false})[values.active?.toLowerCase()]
    const parsed=productInput.safeParse(values)
    const sku=values.sku?.toUpperCase()
    let error=parsed.success?'':parsed.error.issues.map(issue=>issue.path[0]).join(', ')
    if (seen.has(sku)) error='Trùng SKU trong file'
    seen.add(sku)
    return {line,values:parsed.data || values,error}
  })
}
