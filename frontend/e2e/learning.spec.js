import {test,expect} from '@playwright/test'
import {topics} from '../src/features/learning/topics.js'

test('lesson catalog, tabs and interactive examples',async ({page},info)=>{
  test.skip(!info.config.metadata.licensed)
  test.setTimeout(180000)
  await page.goto('/learn')
  await expect(page.locator('.lesson-list a')).toHaveCount(141)
  const demo=page.getByLabel('RealGrid demo',{exact:true}).locator('.rg-root')
  const errors=[]
  page.on('pageerror',e=>errors.push([page.url(),e.name]))
  for (const id of Object.keys(topics)) {
    await page.locator('.lesson-list a[href="/learn/'+id+'"]').click()
    await expect(page.locator('article h2')).toHaveText(new RegExp('^'+id+'[.] '))
    await expect(page.getByRole('tab')).toHaveCount(5)
    await expect(demo).toBeVisible()
    await page.locator('article .ant-btn-primary').click()
    const [,key,value]=topics[id]
    await expect.poll(()=>page.getByLabel('RealGrid demo',{exact:true}).evaluate((n,k)=>JSON.parse(n.dataset.options || '{}')[k],key),
      {timeout:3000,message:'Applying lesson '+id}).toBe(value)
    await expect.soft(page.getByRole('alert'),'Lesson '+id).toHaveCount(0,{timeout:400})
    await expect(demo).toHaveCount(1)
    const checks={
      1:3,5:1,12:3,34:7,133:10000,
    }
    const read=callback=>page.getByLabel('RealGrid demo',{exact:true}).evaluate(callback)
    const outcome=await page.getByLabel('RealGrid demo',{exact:true}).evaluate((node,id)=>{
      const {grid:g,provider:p}=node.testGrid
      const col=name=>g.columnByName(name)
      const names=()=>g.getColumnNames(true,true)
      switch(Number(id)) {
        case 2:return document.querySelector('link[href*="realgrid-dark"]')!==null
        case 3:case 31:return !g.getRowIndicator().visible
        case 4:case 22:return !g.getHeader().visible
        case 6:case 15:return node.offsetHeight===180
        case 8:case 14:case 18:return names()[0]==='created'
        case 9:case 46:return col('price').numberFormat==='#,##0.00' && typeof p.getValue(0,'price')==='number'
        case 10:case 48:return col('created').datetimeFormat==='yyyy-MM-dd'
        case 13:return g.getDisplayOptions().selectionStyle==='rows'
        case 16:return col('name').width===90
        case 20:return col('name').styleName==='demo-right'
        case 21:return col('name').styleName==='demo-center'
        case 23:return !g.getFooter().visible
        case 24:case 25:return g.saveColumnLayout().length<5
        case 26:return g.getFixedOptions().colCount===1
        case 27:return col('copyPrice').fieldName==='price' || col('copyPrice').fieldName==='PRICE'
        case 28:return names()[0]==='category'
        case 29:return g.getDisplayOptions().fitStyle==='evenFill'
        case 30:case 74:return g.getDisplayOptions().selectionStyle==='singleRow'
        case 32:return g.getDisplayOptions().rowHeight===48
        case 37:case 38:case 40:case 94:case 95:case 96:case 97:case 98:case 99:case 119:return g.isGrouped() && g.getItemCount()>6
        case 39:case 41:case 100:return g.isGrouped() && g.getItemCount()<6
        case 43:return g.getValue(0,'price')===1250000 && g.getValue(5,'price')===95000
        case 49:return col('created').datetimeFormat==='dd/MM/yyyy HH:mm:ss'
        case 50:return col('active').booleanFormat==='N:Y' && p.getValue(0,'active')===true && p.getValue(1,'active')===false && p.getValue(5,'active')===false
        case 53:return col('category').lookupDisplay===true
        case 56:case 61:return col('active').renderer.type==='check'
        case 57:case 58:case 59:case 60:return g.isEditing() || g.isItemEditing()
        case 63:return g.getEditOptions().editable===true
        case 64:return !col('name').editable && g.getEditOptions().editable
        case 73:return g.getCurrent().column==='price' && g.getCurrent().itemIndex===2
        case 76:return !g.getCheckBar().visible
        case 77:return !g.getStateBar().visible
        case 80:return g.getCurrent().column==='category'
        case 81:return g.getCurrent().itemIndex===5
        case 82:return g.getCurrent().itemIndex===2
        case 85:return !g.getSortingOptions().enabled
        case 86:return g.getValue(0,'category')===g.getValue(2,'category') && g.getValue(0,'price')>=g.getValue(1,'price')
        case 87:return !g.getFilteringOptions().enabled
        case 102:return g.getSummary('price','sum')===2815000
        case 103:return Math.round(g.getSummary('price','avg'))===469167
        case 104:return g.getSummary('price','count')===6
        case 105:return g.getSummary('price','min')===95000
        case 106:return g.getSummary('price','max')===1250000
        case 123:return names()[3]==='priceUSD' && col('priceUSD').displayCallback(g,{itemIndex:0},p.getValue(0,'price'))==='50.00'
        case 128:return JSON.parse(localStorage.getItem('lesson.layout')).length===5
        default:return null
      }
    },id)
    if (outcome!==null) expect.soft(Boolean(outcome),'Behavior '+id).toBe(true)
    if (checks[id]) expect(await read(n=>n.testGrid.provider.getRowCount())).toBe(checks[id])
    if (['7','17'].includes(id)) expect(await read(n=>n.testGrid.grid.columnByName('created').visible)).toBe(false)
    if (['11','19'].includes(id)) expect(await read(n=>n.testGrid.grid.columnByName('name').width)).toBe(240)
    if (id==='33') expect(await read(n=>n.testGrid.provider.getRowState(0))).toBe('updated')
    if (id==='35') expect(await read(n=>n.testGrid.provider.getRowState(1))).toBe('deleted')
    if (id==='36') expect(await read(n=>n.testGrid.provider.getValue(1,'price'))).toBe(310000)
    if (id==='44') expect(await read(n=>n.testGrid.provider.getValue(2,'name'))).toBe('Bàn phím K3')
    if (id==='42' || id==='89') expect(await read(n=>n.testGrid.grid.getItemCount())).toBe(3)
    if (id==='88') expect(await read(n=>n.testGrid.grid.getItemCount())).toBe(2)
    if (id==='75') expect(await read(n=>n.testGrid.grid.getCheckedRows())).toEqual([0,2])
    if (id==='136') expect(await read(n=>n.testGrid.provider.getValue(0,'price'))).toBe(1255000)
    const prices={66:190000,69:1250000,70:900000,71:690000,72:1250000}
    if (prices[id]) await expect.configure({soft:true}).poll(()=>read(n=>n.testGrid.provider.getValue(0,'price')),{message:'Price in lesson '+id,timeout:1500}).toBe(prices[id])
    if (id==='92') await expect(page.getByText(/khớp Galaxy/)).toBeVisible()
    if (id==='93') await expect(page.getByText('Sáu sản phẩm có giá cao nhất theo server')).toBeVisible()
    if (id==='134') await expect(page.getByText(/Trang 2 trên/)).toBeVisible()
    if (id==='137') await expect(page.getByText(/Còn 0 phần tử/)).toBeVisible()
    if (id==='138') {
      await page.getByText('Đổi giá từ ngoài grid').click()
      expect(await read(n=>n.testGrid.provider.getValue(0,'price'))).toBe(1251000)
    }
    if (id==='140') await expect(page.getByText(/Giữ nguyên 6 sản phẩm/)).toBeVisible()
    if (['121','122','141'].includes(id)) await expect(page.getByLabel('Phần thực hành').locator('.rg-root')).toBeVisible()
    if (id==='124') await expect(page.locator('meter').first()).toBeVisible()
    if (id==='125') {
      await page.getByRole('slider').press('ArrowRight')
      expect(await read(n=>n.testGrid.provider.getValue(0,'price'))).toBe(1255000)
    }
    if (id==='135') await expect(page.getByText('Đã tải 4 bản ghi')).toBeVisible()
  }
  await page.getByRole('tab',{name:'Mã nguồn'}).click()
  await expect(page.locator('pre')).toContainText('new GridView')
  await page.getByRole('link',{name:'Độ bao phủ',exact:true}).first().click()
  await expect(page.getByLabel('Độ bao phủ bài học').locator('.rg-root')).toBeVisible()
  await page.getByPlaceholder('Tìm chủ đề hoặc API').fill('Boolean Formatting')
  await expect(page.getByText('1 chủ đề',{exact:true})).toBeVisible()
  expect(errors).toEqual([])
})

test('playground keeps instance and persists settings',async ({page},info)=>{
  test.skip(!info.config.metadata.licensed)
  await page.goto('/playground')
  const grid=page.getByLabel('RealGrid demo').locator('.rg-root')
  await expect(grid).toBeVisible()
  const handle=await grid.elementHandle()
  for (const toggle of await page.getByRole('switch').all()) await toggle.click()
  for (const select of await page.locator('.controls').getByRole('combobox').all()) {
    await select.focus()
    await select.press('ArrowDown')
    await select.press('ArrowDown')
    await select.press('Enter')
  }
  expect(await handle.evaluate(n=>n.isConnected)).toBe(true)
  await page.getByText('Nạp mẫu').click()
  await page.getByText('Thu nhóm').click()
  await page.getByText('Mở nhóm').click()
  await page.getByText('Lưu cấu hình').click()
  await page.reload()
  await expect(page.getByRole('switch',{name:'Nhóm dòng'})).toBeChecked()
  await page.evaluate(()=>localStorage.setItem('realgrid.playground.v1','bad json'))
  await page.reload()
  await expect(page.getByRole('switch',{name:'Nhóm dòng'})).not.toBeChecked()
  await expect(grid).toBeVisible()
})
