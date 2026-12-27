import {test,expect} from '@playwright/test'

test('sidebar routes and mobile dark theme stay within viewport',async ({page},info)=>{
  test.skip(!info.config.metadata.licensed)
  test.setTimeout(120000)
  const errors=[]
  page.on('pageerror',e=>errors.push([page.url(),e.name]))
  await page.goto('/dashboard')
  await expect(page.locator('nav a')).toHaveCount(31)
  const routes=await page.locator('nav a').evaluateAll(links=>links.map(n=>n.pathname))
  for(const path of routes) {
    await page.locator('nav a[href="'+path+'"]').click()
    await expect(page).toHaveURL(new RegExp(path+'$'))
    await expect(page.locator('main h1')).toBeVisible()
    if (path!=='/settings') await expect(page.locator('.rg-root').first()).toBeVisible()
    if (path==='/dashboard') await page.screenshot({path:info.outputPath('dashboard.png')})
  }
  await page.getByLabel('Đổi giao diện').click()
  await page.setViewportSize({width:390,height:844})
  for(const path of routes) {
    await page.goto(path)
    await expect(page.locator('[data-dark=true]')).toBeVisible()
    await expect(page.locator('main h1')).toBeVisible()
    if (path!=='/settings') await expect(page.locator('.rg-root').first()).toBeVisible()
    await expect.soft.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth),{timeout:1500,message:path}).toBeLessThanOrEqual(390)
  }
  expect(errors).toEqual([])
})
