import asyncio, subprocess
from playwright.async_api import async_playwright
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8768'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        await ctx.add_init_script(path='/home/claude/hongbao/fakeroom.js')
        errs=[]; pages=[]
        for nm,mom in [('Aaron',False),('妈咪',True)]:
            pg=await ctx.new_page(); pg.on('pageerror',lambda e,nm=nm:errs.append(nm+':'+str(e)))
            await pg.goto('http://localhost:8768/index.html'); await pg.wait_for_timeout(400)
            await pg.fill('#nm',nm)
            if mom: await pg.check('#mom')
            else: await pg.uncheck('#mom')
            await pg.click('#go'); await pg.wait_for_timeout(700); pages.append(pg)
        A,M=pages; await A.wait_for_timeout(800)
        await A.click('#skip1'); await A.wait_for_timeout(900)
        for pg in pages: await pg.evaluate("__hb.me.ready='p2'")
        for _ in range(40):
            if await M.evaluate('__hb.me.scene')=='h13' and await A.evaluate('__hb.me.scene')=='h13': break
            await A.wait_for_timeout(250)
        await A.wait_for_timeout(600)
        for pg in pages: await pg.click('#ok')
        for _ in range(60):
            if await M.evaluate('!!__hb.HG && __hb.HG.ph==="pick"'): break
            await A.wait_for_timeout(200)
        # Aaron plays first
        await A.click('#h3c button[data-a="c6"]'); await A.click('#h3c button[data-a="k1"]'); await A.click('#h3c button[data-a="send"]')
        for _ in range(40):
            if await M.evaluate("__hb.HG.rd[0]===1"): break
            await M.wait_for_timeout(150)
        await M.click('#h3c button[data-a="eye"]'); await M.wait_for_timeout(200)
        await M.click('#h3c button[data-a="ey0"]'); await M.wait_for_timeout(1200)
        shown=await M.evaluate("(document.querySelector('#h3c .peek')||{}).textContent||''")
        a_sees=await A.evaluate("!!document.querySelector('#h3c .peek')")
        print('mom sees:', shown, '| Aaron sees a peek box:', a_sees)
        await M.screenshot(path='q_mom.png')
        print('ERRORS', errs)
        await b.close()
    srv.terminate()
asyncio.run(main())
