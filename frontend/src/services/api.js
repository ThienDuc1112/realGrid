import axios from 'axios'

export const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 12000 })

export async function fetchPage(path, params, schema, signal) {
  try {
    const { data } = await client.get(path, { params, signal })
    const result = schema.safeParse(data)
    if (!result.success) throw new Error('Cấu trúc dữ liệu trả về không hợp lệ.')
    return result.data
  } catch (error) {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error
    throw new Error(error.response?.data?.message || 'Không tải được dữ liệu. Kiểm tra kết nối với API.')
  }
}
