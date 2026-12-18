import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge'})
try {
for(const width of [820,390]){
const page=await browser.newPage({viewport:{width,height:width===820?560:800}})
page.setDefaultTimeout(5000)
await page.goto('http://127.0.0.1:4173/estilos')
for(let i=0;i<3;i++){
await page.locator('[aria-pressed]').nth(i).click()
await page.waitForTimeout(1750)
const rect=await page.locator('.word').boundingBox()
assert(rect.width<=width)
await page.screenshot({path:'intro-'+width+'-'+i+'-test.jpg'})
}
await page.getByText('Usar esta entrada').click()
await page.locator('.mood2').waitFor()
await page.locator('.welcome').waitFor()
console.log(width,'OK')
}
} finally{await browser.close()}
