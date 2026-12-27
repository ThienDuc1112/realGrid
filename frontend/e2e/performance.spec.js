import {test,expect} from '@playwright/test'

test('paging, lazy load, all rows and local paging',async ({page},info)=>{
  test.skip(!info.config.metadata.licensed)
  test.setTimeout(240000)
  const large=process.env.LAB_BENCH==='1'
  const total=large?100000:1000
  const result=page.getByTestId('metrics')
  const read=async()=>JSON.parse(await result.getAttribute('data-result'))
  const assertMode=async (mode,count)=>{
    await expect.poll(async()=> {
      if (!await result.count()) return false
      const data=await read()
      return data.mode===mode && data.count===count
    },{timeout:60000}).toBe(true)
    const data=await read()
    expect(data.total).toBe(total)
    if (large) console.log('benchmark',JSON.stringify(data))
  }
  const select=async (old,next)=>{
    await page.getByText(old,{exact:true}).first().click()
    await page.locator('.ant-select-item-option-content').getByText(next,{exact:true}).or(
      page.locator('.ant-select-item-option-content').filter({hasText:next})).first().click()
  }
  await page.goto('/performance')
  await assertMode('server',100)
  await page.locator('.ant-pagination-item').last().click()
  await expect.poll(async()=>await result.count()?(await read()).last:0).toBe(total)
  await select('Phân trang server','Nạp nối tiếp')
  await assertMode('lazy',100)
  await page.getByText('Nạp thêm',{exact:true}).click()
  await assertMode('lazy',200)
  await select('Nạp nối tiếp','Phân trang local')
  await assertMode('local',total)
  await page.locator('.ant-pagination-item').last().click()
  await select('Phân trang local','Toàn bộ')
  await assertMode('all',total)
  const full=await read()
  expect(full.first).toBe(1)
  expect(full.last).toBe(total)
  if (large) {
    for (let i=0;i<2;i++) {
      const next=page.waitForResponse(r=>r.url().includes('benchmark?'))
      await page.getByText('Đo lại').click()
      await next
      await assertMode('all',total)
    }
    console.log('browser',await page.evaluate(()=>navigator.userAgent))
    await page.getByText('So sánh cập nhật',{exact:true}).click()
    console.log('benchmark updates',await page.getByTestId('updates').getAttribute('data-result'))
  }
  const search=page.getByPlaceholder('Tìm nhóm giao dịch')
  await search.fill('dịch vụ')
  await search.press('Enter')
  await expect.poll(async()=>await result.count()?(await read()).count:0,{timeout:60000}).toBe(Math.floor(total/7))
  if (large) {
    const cdp=await page.context().newCDPSession(page)
    for (let i=0;i<12;i++) {
      await page.getByRole('link',{name:'Cài đặt'}).click()
      await expect(page.locator('.rg-root')).toHaveCount(0)
      await cdp.send('HeapProfiler.collectGarbage')
      const heap=await cdp.send('Runtime.getHeapUsage')
      console.log('benchmark heap',i,heap.usedSize)
      await page.getByRole('link',{name:'Hiệu năng'}).click()
      await expect(result).toBeVisible()
    }
  }
})
