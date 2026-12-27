import {test,expect} from '@playwright/test'
import JSZip from 'jszip'
test('lesson formatting, events, documents and resize',async({page},info)=>{
  test.skip(!info.config.metadata.licensed)
  test.setTimeout(120000)
  await page.goto('/learn')
  const host=page.getByLabel('RealGrid demo',{exact:true})
  const status=page.locator('article p[role=status]')
  for(const id of [45,47,51,52,54,55,62,65,67,68,78,79,83,84,90,91,101,107,108,109,110,111,112,113,114,115,116,117,118,120,126,127,129,130,131,132,139]) {
    await page.locator('.lesson-list a[href="/learn/'+id+'"]').click()
    await expect(page.locator('article h2')).toHaveText(new RegExp('^'+id+'[.] '))
    await page.locator('article .ant-btn-primary').click()
    await expect.poll(()=>host.evaluate(n=>JSON.parse(n.dataset.options||'{}').lesson)).toBe(id)
    const result=await host.evaluate((n,id)=>{
      const {grid:g,provider:p}=n.testGrid
      const col=name=>g.columnByName(name)
      const display=(name,row)=>col(name).displayCallback(g,{dataRow:row,itemIndex:row,column:name},p.getValue(row,name))
      switch(id){
        case 45:return display('name',0)==='BÀN PHÍM K3'
        case 47:return display('price',0).replace(/\s/g,'')==='1.250.000₫'
        case 51:return [0,1,5].map(i=>display('active',i)).join('/')==='Có/Không/Chưa rõ'
        case 52:return display('price',0)==='Cao' && display('price',1)==='Phổ thông'
        case 54:case 55:{
          const style=v=>col('price').styleCallback(g,{value:v})
          return style(id===54?720000:95000)==='demo-high' && !style(300000)
        }
        case 62:return col('price').editor.integerOnly===true
        case 65:case 112:case 113:case 114:
          g.setCurrent({itemIndex:0,column:'price'})
          g.setFocus()
          g.showEditor()
          g.setEditValue(123000,true)
          g.commit()
          return p.getValue(0,'price')===123000
        case 67:case 68:{
          const check=v=>g.onValidateColumn(g,col('price'),false,v,0,0)
          return check(0)?.level==='error' && !check(2000)
        }
        case 90:case 118:g.activateColumnFilters('category',['Thiết bị'],true);return g.getItemCount()===3
        case 101:return g.getFooters().items.length===2
        case 110:case 111:g.setCurrent({itemIndex:3,column:'price'});break
        case 117:g.orderBy(['price'],['ascending']);break
        case 126:return g.getDisplayOptions().showTooltip && g.onShowTooltip(g,{column:'price'},95000)==='95.000 đồng'
        case 127:return !!n.querySelector('.demo-high')
        case 131:g.setCurrent({itemIndex:0,column:'name'});g.setFocus();break
        case 132:window.print=()=>window.printCalled=true;break
        case 139:window.dispatchEvent(new Event('resize'));break
      }
      return true
    },id)
    expect.soft(result,'Outcome '+id).toBe(true)
    if(id===78){
      await expect(host.getByText('Cáp USB-C',{exact:true}).first()).toBeVisible()
      await host.scrollIntoViewIfNeeded()
      const pos=async text=>host.getByText(text,{exact:true}).first().boundingBox()
      const a=await pos('Bàn phím K3'),b=await pos('Cáp USB-C')
      await page.mouse.move(a.x+20,a.y+12)
      await page.mouse.down()
      await page.mouse.move(b.x+20,b.y+b.height-3,{steps:12})
      await page.mouse.up()
    }
    if ([108,109,84].includes(id)){
      const cell=host.getByText('Bàn phím K3',{exact:true}).first()
      if(id===109) await cell.dblclick()
      else if(id===108) await cell.click()
      else {
        await cell.click({button:'right'})
        await page.locator('.rg-popup-item').filter({hasText:'Xem sản phẩm'}).click()
      }
    }
    if ([79,120].includes(id)) await page.keyboard.press('ArrowDown')
    if(id===129){
      const file=page.waitForEvent('download')
      await page.getByRole('button',{name:'Tải Excel mẫu',exact:true}).click()
      expect((await file).suggestedFilename()).toBe('demo.xlsx')
    }
    if(id===130){
      const zip=new JSZip()
      zip.file('xl/worksheets/sheet1.xml','<worksheet><sheetData><row/><row><c r="A2"><v>USB</v></c><c r="B2"><v>Demo</v></c><c r="C2"><v>900</v></c></row></sheetData></worksheet>')
      await page.locator('article input[type=file]').setInputFiles({name:'sample.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:await zip.generateAsync({type:'nodebuffer'})})
      await expect.poll(()=>host.evaluate(n=>n.testGrid.provider.getValue(0,'price'))).toBe(900)
    }
    if(id===131){
      await page.context().grantPermissions(['clipboard-write'])
      await page.evaluate(()=>navigator.clipboard.writeText('USB-A\nUSB-B'))
      await page.keyboard.press('Control+v')
    }
    if(id===132){
      await expect(page.locator('article ol li')).toHaveCount(6)
      await page.getByRole('button',{name:'In bản tóm tắt',exact:true}).click()
      expect(await page.evaluate(()=>window.printCalled)).toBe(true)
    }
    const messages={65:'Đã sửa dòng 0',68:'Bàn phím K3',78:'0, 1, 2',79:'ArrowDown',83:'Bàn phím K3',84:'Bàn phím K3',90:'category',91:'Cáp USB-C, Túi chống sốc',107:'onInitialized · GridView sẵn sàng',108:'Nhấp name',109:'Nhấp đúp name',110:'price',111:'sang 3',112:'Bắt đầu sửa price',113:'Đóng editor price',114:'123000',115:'Provider đổi dòng 0',116:'updated',117:'Cáp USB-C',118:'3 mục',120:'ArrowDown',131:'Đã dán 2 dòng',139:'Đã nhận sự kiện resize'}
    if(messages[id]) await expect.soft(status,'Event '+id).toContainText(messages[id],{timeout:1200})
  }
})
