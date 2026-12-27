import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'

test('real grid sorts, selects, exports Excel and deletes by stable IDs', async ({ page,request },info) => {
  test.skip(!info.config.metadata.licensed)
  const api = 'http://127.0.0.1:18080/api/products'
  const ids = []
  for (const sku of ['NEW-A','NEW-B']) {
    const response = await request.post(api,{data:{sku,productName:sku,brandId:1,categoryId:1,price:20,cost:10,active:true}})
    ids.push((await response.json()).id)
  }
  await page.goto('/products')
  const host = page.getByLabel('RealGrid sản phẩm')
  await expect(host.locator('.rg-root')).toBeVisible()
  await host.evaluate(node => node.testGrid.grid.checkRow(0,true,false,true))
  const remove = page.getByRole('button',{name:/Xoá đã chọn/})
  await remove.click()
  await page.getByText('Xoá lô',{exact:true}).click()
  await expect(page.getByText(/Trùng tên/)).toBeVisible()
  expect((await request.get(api+'/1')).ok()).toBe(true)
  const search = page.getByPlaceholder('Tìm theo tên, SKU, thương hiệu')
  await search.fill('NEW-')
  await search.press('Enter')
  await expect(page.getByText('Đã tải 2 sản phẩm từ API')).toBeVisible()
  await expect(host.locator('.rg-root')).toBeVisible()
  await host.evaluate(node => {
    const {grid} = node.testGrid
    grid.orderBy(['sku'],['descending'])
    grid.setCurrent({itemIndex:0,column:'sku'})
    grid.checkRow(grid.getCurrent().dataRow,true,false,true)
  })
  await expect(page.getByText('Sửa NEW-B')).toBeVisible()
  await expect(remove).toContainText('(1)')
  const pending = page.waitForEvent('download',{timeout:10000})
  await page.getByText('Excel · Trang hiện tại').click()
  const file = await pending
  const zip = await JSZip.loadAsync(await readFile(await file.path()))
  const xml = (await Promise.all(zip.file(/xl\/.*xml$/).map(f=>f.async('string')))).join('')
  expect(xml).toContain('NEW-B')
  expect(xml).not.toContain('SKU-00001')
  await host.evaluate(node => node.testGrid.grid.checkAll(true,false,false,true))
  await expect(remove).toContainText('(2)')
  await remove.click()
  await page.getByText('Xoá lô',{exact:true}).click()
  await expect(page.getByText('Không tìm thấy sản phẩm')).toBeVisible()
  for (const id of ids) expect((await request.get(api+'/'+id)).status()).toBe(404)
})

test('preview and confirm workbook, reject duplicate SKU',async ({page,request})=>{
  await page.goto('/products')
  async function upload(sku) {
    const book=new JSZip()
    const matrix=[['sku','productName','categoryId','brandId','price','cost','active'],[sku,'Camera',1,1,200,50,'true']]
    const xml=matrix.map((cells,index)=>'<row r="'+(index+1)+'">'+cells.map((value,j)=>
      '<c r="'+String.fromCharCode(j+65)+(index+1)+'" t="inlineStr"><is><t>'+value+'</t></is></c>').join('')+'</row>').join('')
    book.file('xl/worksheets/sheet1.xml','<worksheet><sheetData>'+xml+'</sheetData></worksheet>')
    await page.getByLabel('Chọn XLSX').setInputFiles({name:'lab.xlsx',mimeType:'application/octet-stream',
      buffer:await book.generateAsync({type:'nodebuffer'})})
    await expect(page.getByText('Dòng 2 · '+sku,{exact:false})).toBeVisible()
    await page.getByText('Xác nhận nhập').click()
  }
  await page.getByText('Nhập Excel').click()
  await upload('SKU-00001')
  await expect(page.getByText('Trùng SKU. Không nhập dòng nào.')).toBeVisible()
  await upload('IMPORT-E2E')
  await expect(page.getByText('Đã nhập 1 sản phẩm')).toBeVisible()
  const url='http://127.0.0.1:18080/api/products'
  const data=await (await request.get(url+'?keyword=IMPORT-E2E')).json()
  expect(data.content[0].price).toBe(200)
  await request.delete(url+'/'+data.content[0].id)
})
