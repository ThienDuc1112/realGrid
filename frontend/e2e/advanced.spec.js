import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {workshops} from '../src/features/workshops/catalog.js'

for(const [slug,title] of workshops.slice(7)) test('workshop '+slug,async({page},info)=>{
  test.skip(!info.config.metadata.licensed)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.name))
  await page.goto('/workshops/'+slug)
  await expect(page.locator('main h1')).toHaveText(title)
  const host=page.locator('.ws-grid').first()
  const status=page.locator('.ws-message')
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  const read=fn=>host.evaluate(fn)
  const value=(row,key)=>host.evaluate((n,[i,k])=>n.testGrid.provider.getValue(i,k),[row,key])
  const edit=async(row,key,v)=>{
    await host.evaluate((n,[itemIndex,column])=>n.testGrid.grid.setCurrent({itemIndex,column}),[row,key])
    await read(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    await host.evaluate((n,v)=>{
      const g=n.testGrid.grid
      g.setFocus()
      g.showEditor()
      g.setEditValue(v,true)
      g.commit()
    },v)
  }
  await expect(host.locator('.rg-root')).toBeVisible()
  if(slug==='payroll'){
    expect(await value(0,'net')).toBe(12300000)
    await edit(0,'extra',800000)
    await click('Bật / tắt thưởng quý')
    expect(await value(0,'net')).toBe(14000000)
    await click('Bật / tắt thưởng quý')
    expect(await value(0,'net')).toBe(12500000)
  }
  if(slug==='attendance'){
    expect(await value(0,'total')).toBe(20)
    await read(n=>n.testGrid.provider.setValue(0,'d1','P'))
    for(const [month,count] of [['02/2028',29],['03/2028',31],['04/2028',30],['02/2027',28]]){
      await click(month)
      expect(await read(n=>n.testGrid.grid.getColumnNames().length)).toBe(count+2)
    }
    expect(await value(0,'total')).toBe(19)
    expect(await read(n=>n.testGrid.grid.columnByName('d6').editable)).toBe(false)
  }
  if(slug==='purchase'){
    await click('Đổi nhà cung cấp đầu')
    expect(await value(0,'total')).toBe(360000)
    await host.getByText('Chuột',{exact:true}).first().click()
    await page.getByText('Bàn phím',{exact:true}).first().click()
    await expect.poll(()=>value(0,'total')).toBe(1050000)
    expect(await value(0,'unit')).toBe('Bộ')
  }
  if(slug==='sheet'){
    const handle=page.locator('.ws-handle')
    await expect(handle).toBeVisible()
    const box=await handle.boundingBox()
    await page.mouse.move(box.x+6,box.y+6)
    await page.mouse.down()
    await page.mouse.move(box.x+6,box.y+68,{steps:6})
    await page.mouse.up()
    expect(await value(2,'jan')).toBe(1)
    await click('Hoàn tác')
    expect(await value(2,'jan')).toBe(3)
    expect(await value(1,'jan')).toBe(2)
    await click('Làm lại')
    expect(await value(2,'jan')).toBe(1)
    const a=await host.getByText('20.0',{exact:true}).first().boundingBox()
    const b=await host.getByText('42.0',{exact:true}).first().boundingBox()
    await page.mouse.move(a.x+8,a.y+8)
    await page.mouse.down()
    await page.mouse.move(b.x+8,b.y+8,{steps:10})
    await page.mouse.up()
    await click('Điền xuống')
    expect(await value(2,'feb')).toBe(20)
    expect(await value(2,'mar')).toBe(40)
    await page.context().grantPermissions(['clipboard-write'])
    await page.evaluate(()=>navigator.clipboard.writeText('11\t12\n13\t14'))
    await read(n=>{
      n.testGrid.grid.setCurrent({itemIndex:0,column:'jan'})
      n.testGrid.grid.setFocus()
    })
    await page.keyboard.press('Control+v')
    await expect.poll(()=>value(1,'feb')).toBe(14)
    expect(await value(0,'jan')).toBe(11)
  }
  if(slug==='permissions'){
    await click('Cột Xóa')
    expect(await value(3,'remove')).toBe(true)
    await host.getByText('Kho',{exact:true}).click()
    await click('Đảo cả dòng')
    expect(await value(2,'add')).toBe(true)
    await click('Đảo cả dòng')
    expect(await value(2,'read')).toBe(false)
  }
  if(slug==='projects'){
    await host.getByText('Thiết kế',{exact:true}).first().click()
    await click('Thêm việc con')
    await click('Lên trên')
    expect(await read(n=>n.testGrid.grid.getValue(2,'task'))).toBe('Việc mới 1')
    page.once('dialog',dialog=>dialog.accept())
    await click('Xóa nút lá')
    expect(await read(n=>n.testGrid.grid.getItemCount())).toBe(5)
  }
  if(slug==='reconcile'){
    await expect(status).toContainText('Lệch tiền 1')
    await read(n=>n.testGrid.grid.orderBy(['amount'],['descending']))
    const bank=page.locator('.ws-grid').last()
    await bank.evaluate(n=>n.testGrid.grid.setCurrent({itemIndex:3,column:'amount'}))
    await bank.evaluate(n=>{
      const g=n.testGrid.grid
      g.setFocus()
      g.showEditor()
      g.setEditValue(320,true)
      g.commit()
    })
    await expect(status).toContainText('Lệch tiền 0 · Thiếu đối ứng 2')
    expect(await value(1,'result')).toBe('Khớp')
  }
  if(slug==='approval'){
    await click('Gửi duyệt')
    expect(await value(0,'status')).toBe('Chờ duyệt')
    await click('Duyệt')
    await click('Trả về nháp')
    expect(await value(0,'status')).toBe('Đã duyệt')
    await host.getByText('Mua màn hình',{exact:true}).first().dblclick()
    expect(await read(n=>!!n.testGrid.grid.isEditing())).toBe(false)
  }
  if(slug==='documents'){
    await expect(host.locator('.ws-file').first()).toBeVisible()
    const download=page.waitForEvent('download')
    await click('Tải tệp đang chọn')
    const file=await download
    expect(file.suggestedFilename()).toBe('ghi-chu.txt')
    expect(await readFile(await file.path(),'utf8')).toContain('setDataSource')
  }
  if(slug==='personal'){
    await read(n=>{
      const g=n.testGrid.grid
      g.setColumnLayout(['product','code','group','qty','price'])
      g.setColumnProperty('product','width',210)
    })
    await click('Ẩn / hiện giá')
    await click('Lọc thiết bị')
    await click('Lưu bố cục')
    await page.reload()
    await expect(status).toContainText('Đã khôi phục')
    expect(await read(n=>n.testGrid.grid.getItemCount())).toBe(2)
    expect(await read(n=>n.testGrid.grid.getColumnNames(true,true))).toEqual(['product','code','group','qty'])
    expect(await read(n=>n.testGrid.grid.columnByName('product').width)).toBe(210)
    await click('Xóa cấu hình')
    expect(await read(n=>n.testGrid.grid.getItemCount())).toBe(4)
  }
  if(slug==='events'){
    await click('Xóa nhật ký')
    await edit(0,'qty',20)
    for(const event of ['onShowEditor','onEditCommit','onRowUpdated']) await expect(status).toContainText(event,{timeout:2000})
    await click('Sửa qua provider')
    await expect(status).toContainText('onValueChanged')
    await click('Lọc từ 10')
    await expect(status).toContainText('onFilteringChanged')
  }
  if(slug==='validation'){
    await click('Kiểm tra với API')
    await expect(status).toContainText('DEMO-404')
    await edit(2,'sku','SKU-00003')
    await click('Kiểm tra với API')
    await expect(status).toContainText('API xác nhận đủ 3 SKU.')
    await click('Đặt lại')
    await click('Kiểm tra với API')
    await expect(status).toContainText('Không có trên API · DEMO-404')
    await click('Tạo SKU trùng')
    await expect(status).toContainText('SKU trùng')
    await click('Đặt lại')
    await edit(0,'reserved',30).catch(async error=>{
      if(!await status.innerText().then(text=>text.includes('Giữ chỗ'))) throw error
    })
    expect(await value(0,'reserved')).toBe(3)
    await expect(status).toContainText('Giữ chỗ không được lớn hơn tồn.',{timeout:2000})
  }
  expect(errors).toEqual([])
})
