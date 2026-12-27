import {test,expect} from '@playwright/test'
import {workshops} from '../src/features/workshops/catalog.js'

test('workshops demonstrate native grid behavior',async({page},info)=>{
  test.skip(!info.config.metadata.licensed)
  test.setTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.name))
  const host=page.locator('.ws-grid').first()
  const read=fn=>host.evaluate(fn)
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  const status=page.locator('.ws-message')
  await page.goto('/workshops/quote')
  await expect(page.locator('nav a')).toHaveCount(31)
  for(const [slug,title] of workshops){
    await page.locator('nav a[href="/workshops/'+slug+'"]').click()
    await expect(page.locator('main h1')).toHaveText(title)
    await expect(host.locator('.rg-root')).toBeVisible()
    await expect(page.locator('.rg-root')).toHaveCount(['shared','reconcile'].includes(slug)?2:1)
    await page.locator('.ant-collapse-header').click()
    await expect(page.locator('pre')).toContainText('export default function setup')
    if(slug==='quote'){
      await click('Tăng một đèn')
      expect(await read(n=>n.testGrid.provider.getJsonRow(0))).toMatchObject({qty:3,gross:450000,net:405000})
      await click('Tính tổng')
      await expect(status).toContainText('Tổng sau giảm')
      await click('Đặt lại')
      await expect.poll(()=>read(n=>n.testGrid.provider.getValue(0,'net'))).toBe(270000)
    }
    if(slug==='shifts'){
      expect(await read(n=>n.testGrid.grid.getMergedItems(0,'shift',true,true))).toHaveLength(4)
      await click('Xếp theo nhân viên')
      expect(await read(n=>n.testGrid.grid.getValue(1,'shift'))).toContain('B')
      await click('Xếp theo ca')
      await click('Tiêu đề phẳng')
      expect(await read(n=>n.testGrid.grid.saveColumnLayout().length)).toBe(6)
      await click('Tiêu đề nhiều tầng')
      expect(await read(n=>n.testGrid.grid.saveColumnLayout().length)).toBe(3)
    }
    if(slug==='trends'){
      await expect(host.locator('svg,canvas').first()).toBeVisible()
      await click('Mở sáu tháng')
      expect(await read(n=>n.testGrid.grid.columnByName('m6').visible)).toBe(true)
      await read(n=>n.testGrid.grid.setCurrent({itemIndex:0,column:'m6'}))
      await read(n=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
      await read(n=>{
        const {grid}=n.testGrid
        grid.setFocus()
        grid.showEditor()
        grid.setEditValue(90,true)
        grid.commit()
      })
      expect(await read(n=>n.testGrid.provider.getValue(0,'m6'))).toBe(90)
      await click('Ẩn chi tiết')
    }
    if(slug==='dispatch'){
      await click('Chọn tất cả đủ điều kiện')
      await expect(status).toContainText('DH-01, DH-04, DH-05')
      await read(n=>n.testGrid.grid.orderBy(['qty'],['ascending']))
      expect(await read(n=>n.testGrid.grid.getCheckedRows(true))).toEqual([0,3,4])
      await click('Chọn một')
      expect(await read(n=>n.testGrid.grid.getCheckBar().exclusive)).toBe(true)
    }
    if(slug==='tree'){
      await click('Thu tất cả')
      expect(await read(n=>n.testGrid.grid.getItemCount())).toBe(2)
      await click('Mở tất cả')
      expect(await read(n=>n.testGrid.grid.getItemCount())).toBe(15)
      await host.getByText('Kinh doanh',{exact:true}).first().click()
      await expect(status).toContainText('Hà Nội / Kinh doanh · Con trực tiếp 2 · Cấp dưới 2')
    }
    if(slug==='booking'){
      await click('Đổi lịch đầu sang Đà Nẵng')
      expect(await read(n=>n.testGrid.provider.getValue(0,'room'))).toBe('Biển')
      await host.getByText('Biển',{exact:true}).first().click()
      await page.getByText('Sông',{exact:true}).first().click()
      await expect.poll(()=>read(n=>n.testGrid.provider.getValue(0,'room'))).toBe('Sông')
      await host.getByText('Micro',{exact:true}).first().click()
      await expect(page.getByText('Áp dụng',{exact:true})).toBeVisible()
      await page.keyboard.press('Escape')
      await host.getByText('04/01/2027',{exact:true}).first().click()
      await expect(page.getByText('Lưu ngày',{exact:true})).toBeVisible()
      await page.keyboard.press('Escape')
      await click('Xem dòng đã sửa')
      await expect(status).toContainText('Số lịch thay đổi · 1')
    }
    if(slug==='shared'){
      await click('Nhập thêm 5 KB-01')
      await click('Ưu tiên thiếu hàng')
      const other=page.locator('.ws-grid').last()
      expect(await other.evaluate(n=>n.testGrid.grid.getValue(0,'sku'))).toBe('USB-03')
      expect(await other.evaluate(n=>n.testGrid.provider.getValue(0,'free'))).toBe(11)
      await host.getByText('MS-02',{exact:true}).first().click()
      await expect.poll(()=>other.evaluate(n=>n.testGrid.grid.getCurrent().dataRow)).toBe(1)
    }
  }
  await page.goto('/workshops/quote')
  await page.getByLabel('Đổi giao diện').click()
  await page.setViewportSize({width:390,height:844})
  for(const [slug] of workshops){
    await page.goto('/workshops/'+slug)
    await expect(host.locator('.rg-root')).toBeVisible()
    await page.locator('.ant-collapse-header').click()
    await expect(page.locator('pre')).toBeVisible()
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth),{message:slug}).toBeLessThanOrEqual(390)
  }
  expect(errors).toEqual([])
})
