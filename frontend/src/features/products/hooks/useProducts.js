import { useQuery } from '@tanstack/react-query'
import { fetchPage } from '../../../services/api'
import { productPage } from '../schemas/product'

export function useProducts(params) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: ({ signal }) => fetchPage('/products', params, productPage, signal),
    retry: false,
    staleTime: 30000,
  })
}
