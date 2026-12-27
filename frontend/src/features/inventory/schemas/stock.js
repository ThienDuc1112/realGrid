import { z } from 'zod'

const count = z.number().int().min(0).max(2147483647)
export const change = z.object({
  inventoryId:z.number().positive().nullish(), warehouseId:z.number().positive(),
  productId:z.number().positive(), quantity:count, reservedQuantity:count,
  reorderLevel:count, location:z.string().max(255).nullish(),
}).refine(row => row.quantity >= row.reservedQuantity)
export const stockPage = z.object({
  content:z.array(change.and(z.object({
    inventoryId:z.number().positive(), productName:z.string(), sku:z.string(),
    availableQuantity:count,lastUpdated:z.iso.datetime(),
  }))), totalElements:count,
})

export function collectBatch(provider) {
  const { created=[], updated=[], deleted=[] } = provider.getAllStateRows()
  const changes = [...created,...updated].map(row => {
    const entry = change.safeParse(provider.getJsonRow(row))
    if (!entry.success) {
      const error = new Error('Dòng ' + (row+1) + ' cần số nguyên không âm, tồn ≥ giữ chỗ và đủ mã kho, sản phẩm.')
      error.row = row
      throw error
    }
    return entry.data
  })
  return { changes, deleted:deleted.map(row => provider.getValue(row,'inventoryId')).filter(Boolean) }
}
