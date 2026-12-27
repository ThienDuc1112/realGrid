import { z } from 'zod'
import { client } from '../../../services/api'

const order = z.object({
  orderId:z.number(),orderNumber:z.string(),customerId:z.number(),customerName:z.string(),
  orderDate:z.string(),totalAmount:z.number(),discount:z.number(),tax:z.number(),finalAmount:z.number(),
  paymentStatus:z.string(),orderStatus:z.string(),
})
const item = z.object({
  itemId:z.number(),productId:z.number(),sku:z.string(),productName:z.string(),
  unitPrice:z.number(),quantity:z.number(),amount:z.number(),
})
export const detail = z.object({order,items:z.array(item)})
export const orderPage = z.object({content:z.array(order),totalElements:z.number()})
export const lookup = z.object({content:z.array(z.object({id:z.number(),name:z.string()}))})
export const statuses = ['PENDING','SHIPPED','COMPLETED','CANCELLED']
export const transitions = {PENDING:['PENDING','SHIPPED','CANCELLED'],SHIPPED:['SHIPPED','COMPLETED']}

export function totals(lines,discount) {
  const cents = lines.reduce((total,line) => total + Math.round(line.unitPrice*100)*line.quantity,0)
  const net = cents - Math.round(discount*100)
  const tax = Math.round(net/10)
  return {totalAmount:cents/100,tax:tax/100,finalAmount:(net+tax)/100}
}

export async function saveOrder({orderId,orderNumber,customerId,orderDate,discount,paymentStatus,orderStatus},rows) {
  const items = rows.map(({itemId,productId,quantity,unitPrice})=>({itemId,productId,quantity,unitPrice}))
  const body = {orderNumber,customerId,orderDate,discount,paymentStatus,orderStatus,items}
  const response = orderId ? await client.put('/orders/'+orderId,body) : await client.post('/orders',body)
  return detail.parse(response.data)
}
