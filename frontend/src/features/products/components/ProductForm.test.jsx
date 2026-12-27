import {test,expect,vi} from 'vitest'
import {render,fireEvent,screen,waitFor,cleanup} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import ProductForm from './ProductForm'
import {writeProduct} from '../services/productApi'
import {configureProducts} from '../grid/productEvents'
import {columns} from '../grid/productColumns'

vi.mock('../services/productApi',()=>({
  loadOptions:async()=>[{value:1,label:'Demo'}],
  writeProduct:vi.fn(async ({data})=>data),
}))

test('selection maps checked data rows to stable IDs and clears on no current row',()=>{
  const grid={setCheckBar(){},setRowIndicator(){},setStateBar(){},setFooter(){},setDisplayOptions(){},
    setColumnFilters(){},getCheckedRows:()=>[2,0]}
  const current=vi.fn(),checked=vi.fn()
  configureProducts(grid,{getValue:(i,key)=>key==='id' && [82,73,64][i]},current,checked)
  grid.onItemsChecked()
  expect(checked).toHaveBeenCalledWith([64,82])
  grid.onCurrentRowChanged(grid,0,2)
  expect(current).toHaveBeenLastCalledWith(64)
  grid.onCurrentRowChanged(grid,2,-1)
  expect(current).toHaveBeenLastCalledWith(null)
})

test('product formats distinguish dates, amounts and whole stock quantities',()=>{
  const byName=Object.fromEntries(columns.map(c=>[c.name,c]))
  expect(byName.price.numberFormat).toBe('#,##0.##')
  expect(byName.stockQuantity.footer).toMatchObject({expression:'sum',numberFormat:'#,##0'})
  expect(byName.createdAt.datetimeFormat).toBe('dd/MM/yyyy HH:mm')
})

test('invalid SKU blocks save, corrected input invalidates cached product pages',async()=>{
  vi.stubGlobal('matchMedia',()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}))
  vi.stubGlobal('ResizeObserver',class {observe(){} unobserve(){} disconnect(){}})
  const style=window.getComputedStyle.bind(window)
  vi.stubGlobal('getComputedStyle',node=>style(node))
  const cache=new QueryClient()
  const key=['products',{page:2}]
  cache.setQueryData(key,[])
  const item={id:8,sku:'old',productName:'Demo',categoryId:1,brandId:1,price:12,cost:5,active:true,stockQuantity:4}
  const saved=vi.fn()
  try {
    render(<QueryClientProvider client={cache}><ProductForm item={item} onSaved={saved}/></QueryClientProvider>)
    const save=await screen.findByRole('button',{name:'Lưu'})
    await waitFor(()=>expect(save.disabled).toBe(false))
    const sku=screen.getByLabelText('SKU')
    fireEvent.change(sku,{target:{value:'  '}})
    fireEvent.submit(save.closest('form'))
    await screen.findByText('Kiểm tra lại giá trị này',{},{timeout:5000})
    expect(writeProduct).not.toHaveBeenCalled()
    fireEvent.change(sku,{target:{value:'  NEW  '}})
    fireEvent.submit(save.closest('form'))
    await waitFor(()=>expect(saved).toHaveBeenCalledOnce(),{timeout:5000})
    expect(writeProduct.mock.calls[0][0]).toMatchObject({id:8,data:{sku:'NEW'}})
    expect(saved.mock.calls[0][0]).not.toHaveProperty('stockQuantity')
    expect(cache.getQueryState(key).isInvalidated).toBe(true)
  } finally {
    cleanup()
    cache.clear()
    vi.unstubAllGlobals()
  }
},30000)
