import { Input, Select } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { loadOptions } from '../services/productApi'

export default function ProductFilter({ search,setSearch,params,filter }) {
  const categories = useQuery({
    queryKey:['categories'], queryFn:({signal}) => loadOptions('categories',signal),
  })
  return <>
    <Input.Search allowClear value={search} onChange={e => setSearch(e.target.value)}
      placeholder="Tìm theo tên, SKU, thương hiệu" aria-label="Tìm sản phẩm"
      onSearch={v => filter({keyword:v.trim()})}/>
    <Select aria-label="Lọc danh mục" placeholder="Tất cả danh mục" allowClear style={{width:185}}
      loading={categories.isFetching} status={categories.error ? 'error' : undefined}
      options={categories.data?.map(({label}) => ({value:label,label}))}
      value={params.category || undefined} onChange={category => filter({category:category || ''})}/>
    <Select aria-label="Sắp xếp toàn bộ" value={params.sort} onChange={sort => filter({ sort })}
      options={[{value:'id,asc',label:'Theo mã ID'},{value:'price,desc',label:'Giá cao nhất'},{value:'price,asc',label:'Giá thấp nhất'}]}/>
  </>
}
