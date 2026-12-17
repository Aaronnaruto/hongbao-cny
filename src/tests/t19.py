import asyncio, base64, time
from playwright.async_api import async_playwright
SOLVE="for(let r=0;r<9;r++)for(let c=0;c<8;c++)__hb.pz.h[r][c]=__hb.PZ.h[r][c];for(let r=0;r<8;r++)for(let c=0;c<9;c++)__hb.pz.v[r][c]=__hb.PZ.v[r][c];__hb.changed()"
async def press_until(pg, cond, n=14):
    for _ in range(n):
        if await pg.evaluate(cond): return True
        await pg.keyboard.press('KeyZ'); await pg.wait_for_timeout(230)
    return await pg.evaluate(cond)
async def wait(pg, cond, t=60):
    for _ in range(t*5):
        if await pg.evaluate(cond): return True
        await pg.wait_for_timeout(200)
    return False
async def h13_step(pg):
    btns=await pg.evaluate("[...document.querySelectorAll('#h3c button:not([disabled])')].map(b=>b.dataset.a)")
    if 'send' in await pg.evaluate("[...document.querySelectorAll('#h3c button')].map(b=>b.dataset.a)"):
        cs=[b for b in btns if b and b[0]=='c']; ks=[b for b in btns if b and b[0]=='k']
        await pg.click(f'#h3c button[data-a="{cs[-1]}"]'); await pg.click(f'#h3c button[data-a="{ks[0]}"]'); await pg.click('#h3c button[data-a="send"]')
    elif any(b and b[0]=='p' and b!='pass' for b in btns):
        pb=[b for b in btns if b and b[0]=='p' and b!='pass']; await pg.click(f'#h3c button[data-a="{pb[0]}"]')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3)).new_page()
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/hongbao/index.html'); await pg.wait_for_timeout(300)
        await pg.fill('#nm','妈咪'); await pg.check('#mom'); await pg.click('#go'); await pg.wait_for_timeout(800)
        for _ in range(3): await pg.click('#btns button[data-b="bot"]')
        await pg.evaluate("__hb.me.talked=true"); await pg.evaluate("__hb.hostSet('house')"); await pg.wait_for_timeout(300)
        await pg.evaluate("__hb.me.x=192;__hb.me.y=100;__hb.me.f='u'"); await pg.wait_for_timeout(900)
        data=await pg.evaluate("document.getElementById('cv').toDataURL('image/png')"); open('s_sign.png','wb').write(base64.b64decode(data.split(',')[1]))
        # level 1 for real (bots get random times)
        await pg.evaluate("__hb.me.x=184;__hb.me.y=24;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        await press_until(pg,"__hb.me.ready==='p1'",10); await wait(pg,"__hb.me.scene==='puzzle'",15); await pg.wait_for_timeout(2500)
        await pg.click('#ok'); await wait(pg,"__hb.G.phase==='p1go'",20); await pg.wait_for_timeout(3500)
        await pg.evaluate(SOLVE); await pg.evaluate("__hb.bots.forEach((b,i)=>b.res1={ms:40000+i*15000})")
        await wait(pg,"__hb.G.phase==='p1done'",10); await pg.wait_for_timeout(700)
        await pg.click('#ovro'); await pg.wait_for_timeout(400); await pg.screenshot(path='s_ovr1.png'); await pg.click('#ovrx')
        await pg.click('#home'); await pg.wait_for_timeout(800)
        # heavy 13: one fast game each (jump to round 8)
        await pg.evaluate("__hb.me.x=72;__hb.me.y=236;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        await press_until(pg,"__hb.me.ready==='p2'",12); await wait(pg,"__hb.me.scene==='h13'",15)
        await wait(pg,"document.querySelector('#ok') && !document.querySelector('#rules').classList.contains('hidden')",10)
        await pg.click('#ok'); await wait(pg,"__hb.G.phase==='p2go' && !!__hb.HG",30)
        shot=False; t0=time.time(); seen=set()
        while time.time()-t0<240:
            st=await pg.evaluate("(()=>{const S=__hb.HG;return S?[S.ph,S.g,S.r]:null})()")
            if not st: await pg.wait_for_timeout(200); continue
            if st[0]=='end': break
            if st[0]=='pick' and st[2]<7 and (st[1],'ff') not in seen: await pg.evaluate("__hb.HG.r=7"); seen.add((st[1],'ff'))
            if st[1]==2 and st[0]=='pick' and not shot: await pg.wait_for_timeout(300); await pg.screenshot(path='s_h13.png'); shot=True
            await h13_step(pg); await pg.wait_for_timeout(200)
        await wait(pg,"__hb.G.phase==='p2done'",15); await pg.wait_for_timeout(800)
        await pg.click('#home'); await pg.wait_for_timeout(800)
        await pg.click('#skip1'); await wait(pg,"__hb.G.phase==='p3done'",5); await pg.wait_for_timeout(600)
        print('hud buttons:', await pg.evaluate("[...document.querySelectorAll('#btns button')].map(b=>b.textContent)"))
        await pg.click('#btns button[data-b="ovr"]'); await pg.wait_for_timeout(400); await pg.screenshot(path='s_ovr3.png'); await pg.click('#ovrx')
        await pg.evaluate("__hb.me.x=160;__hb.me.y=188;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        await press_until(pg,"__hb.me.ready==='p4'",14); await wait(pg,"__hb.me.scene==='wall'",15); await pg.wait_for_timeout(900)
        await pg.screenshot(path='s_wallrank.png')
        print('ERRORS', errs); await b.close()
asyncio.run(main())
