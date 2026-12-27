import { z } from 'zod'

export const product = z.object({
    categoryId: z.number().int(), brandId: z.number().int(),
    id: z.number().int(), sku: z.string(), productName: z.string(),
    category: z.string(), brand: z.string(), cost: z.number(), price: z.number(),
    stockQuantity: z.number().int(), status: z.string(), active: z.boolean(),
    createdAt: z.iso.datetime(), updatedAt: z.iso.datetime(),
})

export const productPage = z.object({
  content: z.array(product),
  totalElements: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  size: z.number().int().positive(), number: z.number().int().nonnegative(),
})

export const productInput = product.pick({
  categoryId: true, brandId: true, active: true,
}).extend({
  categoryId: z.number().int().positive(),
  brandId: z.number().int().positive(),
  sku: z.string().trim().min(1).max(64),
  productName: z.string().trim().min(1).max(255),
  price: z.number().nonnegative(),
  cost: z.number().nonnegative(),
})
