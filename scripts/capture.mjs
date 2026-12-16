import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1100},deviceScaleFactor:1});await page.goto('http://127.0.0.1:4189',{waitUntil:'domcontentloaded',timeout:90000});await page.locator('canvas').waitFor();await page.getByText('Preparando seu estúdio…').waitFor({state:'hidden'});await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,5000))]));await mkdir('docs/images',{recursive:true});await page.screenshot({path:'docs/images/desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'docs/images/mobile.png',fullPage:true});
 await page.setViewportSize({width:1440,height:1100});await page.getByRole('button',{name:'Ativar ambiente noturno'}).click();await page.getByRole('button',{name:'Cor Giz'}).click();await page.locator('#configurator').screenshot({path:'docs/images/night.png'});console.log('Capturas geradas.');
}finally{await browser.close();}
