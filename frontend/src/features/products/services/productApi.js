import { z } from 'zod'
import { client, fetchPage } from '../../../services/api'
import { product } from '../schemas/product'

const options = z.object({
  content: z.array(z.object({ id: z.number(), name: z.string() })),
  totalPages: z.number(),
})

export async function loadOptions(resource, signal) {
  const result = []
  let page = 0
  while (true) {
    const data = await fetchPage('/' + resource, { size: 200, page }, options, signal)
    result.push(...data.content.map(item => ({ value: item.id, label: item.name })))
    if (++page >= data.totalPages) return result
  }
}

export async function writeProduct({ id, data, remove }) {
  if (remove) {
    await client.delete('/products/' + id)
    return null
  }
  const response = id ? await client.put('/products/' + id, data) : await client.post('/products', data)
  return product.parse(response.data)
}
