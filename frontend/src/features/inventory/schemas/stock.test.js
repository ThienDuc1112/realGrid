import {expect,test} from 'vitest'
import { collectBatch } from './stock'
import { totals } from '../../orders/services/orders'

test('draft changes use provider IDs and omit derived fields',()=>{
  const row={inventoryId:52,warehouseId:1,productId:10,quantity:9,reservedQuantity:3,reorderLevel:1}
  const provider={
    getAllStateRows:()=>({updated:[2],deleted:[1],createAndDeleted:[3]}),
    getValue:()=>91,getJsonRow:()=>({...row,availableQuantity:0}),
  }
  expect(collectBatch(provider)).toEqual({changes:[row],deleted:[91]})
  row.quantity=2
  expect(()=>collectBatch(provider)).toThrow(/Dòng 3/)
})

test('order preview rounds half cents after discount',()=>{
  expect(totals([{quantity:1,unitPrice:1.05}],0)).toEqual({totalAmount:1.05,tax:0.11,finalAmount:1.16})
})
