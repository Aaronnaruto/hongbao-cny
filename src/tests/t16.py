import asyncio
from playwright.async_api import async_playwright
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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)).new_page()
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/hongbao/index.html'); await pg.wait_for_timeout(300)
        await pg.fill('#nm','妈咪'); await pg.check('#mom'); await pg.click('#go'); await pg.wait_for_timeout(800)
        for _ in range(3): await pg.click('#btns button[data-b="bot"]')
        await pg.click('#btns button[data-b="start"]')
        print('walk-in ->', await wait(pg,"__hb.G.phase==='house'",12), 'me at', await pg.evaluate("[Math.round(__hb.me.x),Math.round(__hb.me.y)]"))
        # walk to the NPC with the keyboard to prove the path is open
        await pg.evaluate("__hb.me.x=192;__hb.me.y=262;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        print('talked to 福伯:', await press_until(pg,"__hb.me.talked",22))
        # walk up to the hall and the dining room by holding keys
        await pg.keyboard.down('ArrowLeft'); await pg.wait_for_timeout(600); await pg.keyboard.up('ArrowLeft')
        await pg.keyboard.down('ArrowUp'); await pg.wait_for_timeout(2600); await pg.keyboard.up('ArrowUp')
        print('after walking up, me at', await pg.evaluate("[Math.round(__hb.me.x),Math.round(__hb.me.y)]"))
        await pg.evaluate("__hb.me.x=184;__hb.me.y=24;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        print('mural ready:', await press_until(pg,"__hb.me.ready==='p1'",10))
        print('puzzle ->', await wait(pg,"__hb.me.scene==='puzzle'",15))
        await pg.click('#skip1'); await wait(pg,"__hb.G.phase==='p1done'",5); await pg.wait_for_timeout(500)
        if await pg.is_visible('#home'): await pg.click('#home'); await pg.wait_for_timeout(800)
        await pg.evaluate("__hb.me.x=72;__hb.me.y=236;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        print('cats ready:', await press_until(pg,"__hb.me.ready==='p2'",12))
        print('h13 ->', await wait(pg,"__hb.me.scene==='h13'",15))
        await pg.click('#skip1'); await wait(pg,"__hb.G.phase==='p2done'",5); await pg.wait_for_timeout(800)
        if await pg.is_visible('#home'): await pg.click('#home'); await pg.wait_for_timeout(800)
        await pg.evaluate("__hb.me.x=312;__hb.me.y=256;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        print('square ready:', await press_until(pg,"__hb.me.ready==='p3'",10))
        print('r3 ->', await wait(pg,"__hb.me.scene==='r3'",15))
        await pg.click('#skip1'); await wait(pg,"__hb.G.phase==='p3done'",5); await pg.wait_for_timeout(800)
        if await pg.is_visible('#home'): await pg.click('#home'); await pg.wait_for_timeout(800)
        await pg.evaluate("__hb.me.x=160;__hb.me.y=188;__hb.me.f='u'"); await pg.wait_for_timeout(200)
        print('wall ready:', await press_until(pg,"__hb.me.ready==='p4'",14))
        print('wall ->', await wait(pg,"__hb.me.scene==='wall'",15))
        await pg.screenshot(path='z_wall.png')
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
