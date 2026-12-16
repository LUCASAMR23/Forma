import { test, expect } from '@playwright/test';
test('configura produto, explora 3D e exporta PNG',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/webgl|shader|three/i.test(m.text()))errors.push(m.text());});
 await page.goto('/');await expect(page.locator('canvas')).toBeVisible();await expect(page.getByText('Preparando seu estúdio…')).toHaveCount(0);await expect(page.locator('.fallback')).toHaveCount(0);
 await page.getByRole('button',{name:'Prisma',exact:true}).click();await expect(page.locator('.product-title h2')).toHaveText('Prisma.');
 await page.getByRole('button',{name:'Cor Cobalto'}).click();await page.getByRole('button',{name:'Metal acetinado'}).click();
 await page.getByRole('button',{name:'Ativar ambiente noturno'}).click();await expect(page.locator('.product-stage')).toHaveClass(/night/);
 await page.getByRole('button',{name:'Separar componentes'}).click();await expect(page.locator('.exploded-note')).toBeVisible();
 await page.getByRole('button',{name:'Modo imersivo',exact:true}).click();await expect(page.locator('.header')).toBeHidden();await page.keyboard.press('Escape');await expect(page.locator('.header')).toBeVisible();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Capturar imagem'}).click();expect((await download).suggestedFilename()).toBe('forma-cone-cobalt.png');expect(errors).toEqual([]);
});
test('salva, recupera e exclui uma configuração',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Órbis',exact:true}).click();await page.getByRole('slider',{name:'Intensidade',exact:true}).fill('41');await page.getByRole('switch',{name:'Luminária acesa'}).click();
 await page.getByRole('button',{name:'Salvar minha peça'}).click();await expect(page.getByRole('textbox',{name:'Nome da peça'})).toBeFocused();await page.getByRole('textbox',{name:'Nome da peça'}).fill('Meu canto');await page.getByRole('button',{name:'Salvar criação',exact:true}).click();
 await page.reload();await page.getByRole('button',{name:/Minhas peças/}).click();await page.getByRole('button',{name:/Meu canto Órbis/}).click();await expect(page.getByRole('slider',{name:'Intensidade',exact:true})).toHaveValue('41');await expect(page.getByRole('switch',{name:'Luminária acesa'})).not.toBeChecked();
 await page.getByRole('button',{name:/Minhas peças/}).click();await page.getByRole('button',{name:'Excluir Meu canto'}).click();await expect(page.getByText('O começo de uma coleção.')).toBeVisible();
});
test('link reproduz configuração e JSON é exportado',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Cor Musgo'}).click();await page.getByRole('slider',{name:'Temperatura',exact:true}).fill('22');await page.getByRole('link',{name:'O design',exact:true}).click();await expect(page.getByRole('button',{name:'Cor Musgo'})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Compartilhar configuração'}).click();const url=await page.getByRole('textbox',{name:'Link da configuração'}).inputValue();await page.goto(url);await page.reload();await expect(page.getByRole('button',{name:'Cor Musgo'})).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('slider',{name:'Temperatura',exact:true})).toHaveValue('22');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Baixar ficha da sua criação'}).click();expect((await download).suggestedFilename()).toBe('forma-dome.json');
 await page.goto('/#design=%7B%22color%22%3A%22invalid%22%7D');await expect(page.getByRole('button',{name:'Cor Páprica'})).toHaveAttribute('aria-pressed','true');
});
test('mobile e alternativa sem WebGL preservam editor acessível',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.addInitScript(()=>{localStorage.setItem('forma-collection-v1','broken');const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]){if(type.startsWith('webgl'))return null;return original.apply(this,[type,...args] as Parameters<typeof original>);} as typeof original;});
 await page.goto('/');await expect(page.getByText(/Prévia simplificada/)).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByRole('button',{name:'Salvar minha peça'}).click();await expect(page.getByRole('textbox',{name:'Nome da peça'})).toBeFocused();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toBeHidden();
});
