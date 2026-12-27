export const fields = Object.entries({
  id: 'number', sku: 'text', productName: 'text', category: 'text', brand: 'text',
  price: 'number', cost: 'number', stockQuantity: 'number', status: 'text', active: 'boolean',
  createdAt: 'datetime', updatedAt: 'datetime',
}).map(([fieldName,dataType]) => ({fieldName,dataType}))
