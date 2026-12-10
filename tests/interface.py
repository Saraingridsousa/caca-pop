from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import os
origin=os.getenv('CACAPOP_URL', 'http://127.0.0.1:8000/')
binary=os.getenv('CHROME_BIN')
def coords(loc):
 b=loc.bounding_box()
 return b['x']+b['width']/2,b['y']+b['height']/2
with sync_playwright() as p:
 chromium=p.chromium.launch(executable_path=binary,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h,touch in [(320,720,True),(390,844,True),(768,1024,True),(1194,834,True),(1366,1024,True),(1366,900,False)]:
  ctx=chromium.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,timezone_id='America/Sao_Paulo')
  page=ctx.new_page(); errs=[];page.on('pageerror',lambda e: errs.append(str(e)))
  page.clock.install(time='2026-12-10T23:58:00Z')
  page.goto(origin)
  expect(page.locator('.cell')).to_have_count(256)
  expect(page.locator('#palavras li')).to_have_count(10)
  assert page.evaluate('document.documentElement.clientWidth===document.documentElement.scrollWidth'),w
  jogo=page.locator(".game").bounding_box()
  lista=page.locator(".cartela").bounding_box()
  bilhete=page.locator(".memo").bounding_box()
  if touch:
   assert lista['y'] >= jogo['y']+jogo['height']-1, (w,jogo,lista)
   assert bilhete['y'] >= lista['y']+lista['height']-1, (w,lista,bilhete)
  else:
   assert lista['x'] >= jogo['x']+jogo['width']-1, (w,jogo,lista)
  palavras=page.evaluate("async()=>{const m=await import('./jogo.mjs');return m.criarGrade(m.dataBrasilia()).words;}")
  cell=lambda i:page.locator(f'[data-celula="{i}"]')
  if touch:
   g=palavras[0]['caminho']
   a=cell(g[0]);b=cell(g[-1]);a.tap();b.tap()
   expect(page.locator('#total')).to_have_text('1/10')
   if w==390:
    g=palavras[1]['caminho']; a=cell(g[0]);b=cell(g[-1]);a.scroll_into_view_if_needed();b.scroll_into_view_if_needed()
    ax,ay=coords(a);bx,by=coords(b)
    d=ctx.new_cdp_session(page)
    d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':ax,'y':ay}]})
    for z in range(1,9):d.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':ax+(bx-ax)*z/8,'y':ay+(by-ay)*z/8}]})
    d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    expect(page.locator('#total')).to_have_text('2/10')
  else:
   g=palavras[0]['caminho']; a=cell(g[0]); b=cell(g[-1]);
   a.scroll_into_view_if_needed();b.scroll_into_view_if_needed(); ax,ay=coords(a);bx,by=coords(b)
   page.mouse.move(ax,ay);page.mouse.down();page.mouse.move(bx,by,steps=10);page.mouse.up()
   expect(page.locator('#total')).to_have_text('1/10')
   g=palavras[1]['caminho'];cell(g[0]).press('Enter');cell(g[-1]).press('Enter')
   expect(page.locator('#total')).to_have_text('2/10')
   for m in palavras[2:]:
    g=m['caminho'];cell(g[0]).click();cell(g[-1]).click()
   expect(page.locator('#final')).to_be_visible()
   expect(page.locator('#total')).to_have_text('10/10')
  valor=page.locator('#total').inner_text()
  page.reload();expect(page.locator('#total')).to_have_text(valor)
  page.get_by_role('button',name='Como jogar').click();expect(page.get_by_role('dialog')).to_be_visible()
  page.get_by_role('button',name='Bora jogar!').click();expect(page.get_by_role('dialog')).not_to_be_visible()
  assert not errs, (w,errs)
  if os.getenv('CAPTURAR') and w in (390,1366): 
   page.evaluate('scrollTo(0,0)')
   page.screenshot(path=str(Path(__file__).with_name(f'caca-{w}.png')),full_page=True)
  print(w,'px OK, progresso salvo',valor,flush=True)
  ctx.close()
 chromium.close()
