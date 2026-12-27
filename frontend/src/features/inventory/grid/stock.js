const integers = ['quantity','reservedQuantity','reorderLevel']
export const fields = [
  ...['inventoryId','warehouseId','productId',...integers,'availableQuantity'].map(fieldName => ({fieldName,dataType:'number'})),
  ...['sku','productName','location','lastUpdated'].map(fieldName => ({fieldName,dataType:'text'})),
]

function available(grid,index) {
  return grid.getValue(index.itemIndex,'quantity') - grid.getValue(index.itemIndex,'reservedQuantity')
}

export function stockColumns(warehouses) {
  return [
    ['sku','SKU',120],
    ['productName','Sản phẩm',180],
    ['warehouseId','Kho',160,{editable:true, editor:{type:'dropdown'}, lookupDisplay:true,
      values:warehouses.map(w => String(w.value)),labels:warehouses.map(w => w.label)}],
    ...integers.map((key,i) => [key,['Tồn','Giữ chỗ','Ngưỡng'][i],95,{
      editable:true,editor:{type:'number',integerOnly:true},numberFormat:'#,##0',
    }]),
    ['availableQuantity','Khả dụng',110,{
      displayCallback:(grid,index) => String(available(grid,index)),
      styleCallback:(grid,cell) => {
        const n = available(grid,cell.index)
        if (n < 0) return 'stock-invalid'
        if (n <= grid.getValue(cell.index.itemIndex,'reorderLevel')) return 'stock-low'
      },
    }],
    ['location','Vị trí',130,{editable:true,editor:{type:'text'}}],
    ['lastUpdated','Cập nhật',185], ['inventoryId','ID',80], ['productId','Mã SP',90],
  ].map(([name,text,width,options]) => ({name,fieldName:name,header:{text},width,editable:false,...options}))
}

export function setupStock(grid,provider,sync) {
  provider.setOptions({softDeleting:true,deleteCreated:true,restoreMode:'auto',checkStates:true})
  grid.setEditOptions({editable:true,commitByCell:true,commitWhenLeave:true})
  grid.setDisplayOptions({rowHeight:34})
  grid.setStateBar({visible:true})
  grid.setCheckBar({visible:false})
  grid.setFooter({visible:false})
  grid.onValidateColumn = (_,column,inserting,value) => {
    if (integers.includes(column.name) && (!Number.isInteger(value) || value<0)) {
      return {level:'error',message:'Nhập số nguyên không âm'}
    }
  }
  provider.onRowStateChanged = provider.onRowStatesChanged = provider.onDataChanged =
    provider.onRowInserted = provider.onRowDeleted = provider.onRowUpdated = () => sync(provider)
}
