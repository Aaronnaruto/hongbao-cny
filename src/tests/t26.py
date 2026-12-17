import asyncio, subprocess, time
from playwright.async_api import async_playwright
PORT=8777
PICK="(()=>{const W=__hb.WS; if(!W||W.ph!=='pick')return 'np'; const i=W.q[W.k], who=W.pl[i]; if(who.id!==__hb.me.id)return 'wait'; const s=W.own.findIndex(o=>o<0); __hb.me.p4={k:W.k,s}; return 'picked '+s})()"
async def wst(pg): return await pg.evaluate("(()=>{const W=__hb.WS;return {host:__hb.amHost(),ph:__hb.G.phase,w:W&&W.ph,k:W&&W.k,wv:W&&W.wv,turn:W&&W.ph==='pick'?W.pl[W.q[W.k]].name:'',pill:document.querySelector('#net2').textContent}})()")
async def main():
    srv=subprocess.Popen(['python3','-m','http.server',str(PORT)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        errs=[]; P={}
        for nm,mom in [('Aaron',False),('妈咪',True)]:
            c2=await b.new_context(viewport={'width':390,'height':844}); await c2.add_init_script(path='/home/claude/hongbao/pause_shim.js'); pg=await c2.new_page(); pg.on('pageerror',lambda e,nm=nm:errs.append(nm+':'+str(e)))
            await pg.goto(f'http://localhost:{PORT}/index.html?net=mqtt&room=t26&broker=ws://localhost:8883,ws://localhost:8899'); await pg.wait_for_timeout(400)
            await pg.fill('#nm',nm)
            if mom: await pg.check('#mom')
            await pg.click('#go'); await pg.wait_for_timeout(900); P[nm]=pg
        A,M=P['Aaron'],P['妈咪']; await A.wait_for_timeout(3000)
        for lv in (1,2,3):
            await A.click('#skip1'); await A.wait_for_timeout(1500)
            for pg in P.values(): await pg.evaluate(f"__hb.me.ready='p{lv+1}'")
            await A.wait_for_timeout(1500)
            ph=await A.evaluate('__hb.G.phase')
            if lv<3:
                for _ in range(40):
                    if await M.evaluate('!document.querySelector("#rules").classList.contains("hidden")'): break
                    await A.wait_for_timeout(250)
        for _ in range(80):
            if (await wst(M))['w']=='pick': break
            await A.wait_for_timeout(250)
        print('wall pick start', await wst(A))
        await A.evaluate('__lock(true)'); slept=time.time(); woke=False; log=[]
        t0=time.time()
        while time.time()-t0<120:
            s=await wst(M)
            if s['w']=='done': break
            r=await M.evaluate(PICK)
            if not woke and s['turn']=='Aaron' and time.time()-slept>15:
                print('Aaron\'s turn while locked 15s+ -> M:', s); await A.evaluate('__lock(false)'); woke=True; await A.wait_for_timeout(3500)
            if woke: await A.evaluate(PICK)
            await M.wait_for_timeout(400)
        if not woke: await A.evaluate('__lock(false)')
        await A.wait_for_timeout(2500)
        own=[await pg.evaluate('JSON.stringify(__hb.WS.own)') for pg in P.values()]
        print('done', await wst(A), await wst(M), '| same result on both:', own[0]==own[1])
        await M.screenshot(path='wall_net.png')
        print('ERRORS', errs); await b.close()
    srv.terminate()
asyncio.run(main())
