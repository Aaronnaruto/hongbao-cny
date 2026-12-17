import asyncio, base64, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/hongbao/art/'+sys.argv[1]); await pg.wait_for_function('window.__done')
        data=await pg.evaluate("document.getElementById('out').toDataURL('image/png')")
        open(sys.argv[2],'wb').write(base64.b64decode(data.split(',')[1])); print('saved', errs)
        await b.close()
asyncio.run(main())
