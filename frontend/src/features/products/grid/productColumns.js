import { money, date, quantity } from './productStyles'

export const columns = [
  ['sku','SKU',125,{ footer: {text:'Tổng tồn'} }],
  ['productName','Tên sản phẩm',220], ['category','Danh mục',150], ['brand','Thương hiệu',120],
  ['price','Giá bán (₫)',125,money], ['stockQuantity','Tồn kho',105,quantity],
  ['active','Đang bán',100,{booleanFormat:'Không:Có'}],
  ['cost','Giá vốn (₫)',125,money], ['status','Trạng thái',140],
  ['createdAt','Ngày tạo',155,date], ['updatedAt','Cập nhật',155,date], ['id','ID',75],
].map(([name,text,width,options]) => ({ name, fieldName:name, header:{text}, width, ...options }))
