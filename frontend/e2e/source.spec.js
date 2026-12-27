import {test,expect} from '@playwright/test'
import {writeFile} from 'node:fs/promises'
import {relative} from 'node:path'

test('copied example runs independently of the application shell',async ({page,context},info)=>{
  test.skip(!info.config.metadata.licensed)
  await context.grantPermissions(['clipboard-read','clipboard-write'])
  await page.goto('/learn/66')
  await page.getByRole('tab',{name:'Mã nguồn'}).click()
  await page.getByText('Sao chép mã',{exact:true}).click()
  await expect(page.getByText('Đã sao chép Demo.jsx')).toBeVisible()
  const source=await page.evaluate(()=>navigator.clipboard.readText())
  // Run only the exact code shipped in our local example, never arbitrary clipboard text.
  expect(source.replaceAll('\r\n','\n')).toBe((await page.locator('pre').textContent()).replaceAll('\r\n','\n'))
  const html=info.outputPath('index.html')
  await writeFile(info.outputPath('Demo.jsx'),source)
  await writeFile(info.outputPath('entry.jsx'),`
    import Demo from './Demo'
    import {createRoot} from 'react-dom/client'
    createRoot(document.getElementById('root')).render(<Demo/>)
  `)
  await writeFile(html,'<html><body><div id="root"></div><script type="module" src="./entry.jsx"></script></body></html>')
  await page.goto('/'+relative(process.cwd(),html).replaceAll('\\','/'))
  await expect(page.locator('.rg-root')).toBeVisible()
  await expect(page.getByText('Giá mới trong provider 190000')).toBeVisible()
})
