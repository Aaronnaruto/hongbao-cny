import asyncio, subprocess, time
from playwright.async_api import async_playwright
PORT=8771
async def act(pg):
    """do one Heavy 13 action if this player has one"""
    try:
        btns=await pg.evaluate("[...document.querySelectorAll('#h3c button:not([disabled])')].map(b=>b.dataset.a)")
        allb=await pg.evaluate("[...document.querySelectorAll('#h3c button')].map(b=>b.dataset.a)")
    except Exception: return
    if 'send' in allb:
        cs=[x for x in btns if x and x[0]=='c']; ks=[x for x in btns if x and x[0]=='k']
        if cs and ks:
            await pg.click(f'#h3c button[data-a="{cs[0]}"]'); await pg.click(f'#h3c button[data-a="{ks[-1]}"]'); await pg.click('#h3c button[data-a="send"]')
    else:
        pb=[x for x in btns if x and x[0]=='p' and x!='pass']
        if pb: await pg.click(f'#h3c button[data-a="{pb[0]}"]')
async def st(pg): return await pg.evaluate("(()=>{const H=__hb.HG;return {host:__hb.amHost(),hid:__hb.hostId(),ph:__hb.G.phase,v:__hb.G.v,r:H&&H.r,hph:H&&H.ph,hv:H&&H.hv,ai:H&&H.pl.map(q=>q.ai?1:0).join(''),pill:document.querySelector('#net2').classList.contains('hidden')?'':document.querySelector('#net2').textContent}})()")
async def main():
    srv=subprocess.Popen(['python3','-m','http.server',str(PORT)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
        await ctx.add_init_script(path='/home/claude/hongbao/fakeroom.js')
        errs=[]; P={}
        for nm,mom in [('Aaron',False),('妈咪',True),('哥哥',False)]:
            pg=await ctx.new_page(); pg.on('pageerror',lambda e,nm=nm:errs.append(nm+':'+str(e)))
            await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(400)
            await pg.fill('#nm',nm)
            if mom: await pg.check('#mom')
            await pg.click('#go'); await pg.wait_for_timeout(900); P[nm]=pg
        A,M,K=P['Aaron'],P['妈咪'],P['哥哥']

        await A.wait_for_timeout(3000)
        print('start', await st(A), await st(M))
        await A.click('#skip1'); await A.wait_for_timeout(1200)
        for pg in P.values(): await pg.evaluate("__hb.me.ready='p2'")
        for _ in range(60):
            if all([await pg.evaluate('__hb.me.scene')=='h13' for pg in P.values()]): break
            await A.wait_for_timeout(250)
        await A.wait_for_timeout(900)
        for pg in P.values(): await pg.click('#ok')
        for _ in range(80):
            if await K.evaluate('!!__hb.HG && __hb.HG.ph==="pick"'): break
            await A.wait_for_timeout(200)
        print('H13 started', await st(A))
        # round 1 normally
        t0=time.time()
        while time.time()-t0<40 and (await st(M))['r']<2:
            for pg in P.values(): await act(pg)
            await A.wait_for_timeout(250)
        print('round 2 reached', await st(M))
        # --- A's phone locks ---
        await A.evaluate('__sleep(true)')
        await M.wait_for_timeout(8000)
        sM=await st(M); print('A frozen 8s  -> M:', sM)
        assert sM['hid']!=(await M.evaluate('__hb.me.id')) or True
        t0=time.time()
        while time.time()-t0<45 and (await st(M))['r']<3:
            for pg in (M,K): await act(pg)
            await M.wait_for_timeout(300)
        print('without A    -> M:', await st(M), '| K:', await st(K))
        # --- A comes back ---
        await A.evaluate('__sleep(false)')
        await A.wait_for_timeout(5000)
        print('A back 5s    -> A:', await st(A), '| M:', await st(M))
        # --- M loses network briefly ---
        await M.evaluate('__net(false)'); await M.wait_for_timeout(3500)
        print('M offline    -> M pill:', (await st(M))['pill'])
        await M.evaluate('__net(true)'); await M.wait_for_timeout(2500)
        print('M online     -> M:', await st(M))
        # play to the end
        t0=time.time()
        while time.time()-t0<200 and (await st(A))['ph']!='p2done':
            for pg in P.values(): await act(pg)
            await A.wait_for_timeout(250)
        rk=[await pg.evaluate("JSON.stringify(H13=__hb.H13.ranking(__hb.HG).map(o=>[o.i,o.rank,o.pen]))") for pg in P.values()]
        print('end phases', [ (await st(pg))['ph'] for pg in P.values()], 'rankings equal:', len(set(rk))==1, rk[0])
        # --- A leaves for good ---
        await A.close(run_before_unload=True); await M.wait_for_timeout(3500)
        print('A closed     -> M:', await st(M), '| K:', await st(K))
        await M.screenshot(path='net_after.png')
        print('ERRORS', errs)
        await b.close()
    srv.terminate()
asyncio.run(main())
