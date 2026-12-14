import asyncio, sys
from playwright.async_api import async_playwright
BASE='http://localhost:4173'
fails=[]; errors=[]
def check(name, cond):
    print(('PASS ' if cond else 'FAIL ')+name)
    if not cond: fails.append(name)
async def main():
    global go
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':1440,'height':900}); pg=await ctx.new_page()
        pg.on('console', lambda m: errors.append((pg.url,m.text)) if m.type=='error' and 'ERR_NAME_NOT_RESOLVED' not in m.text else None)
        pg.on('pageerror', lambda e: errors.append((pg.url,str(e))))
        async def go(u):
            await pg.goto(u); await pg.wait_for_selector('h1'); await pg.wait_for_timeout(120)
        routes=['/','/machines','/machines/servers','/machines/clusters','/how-we-work','/about','/contact','/requirement-builder','/sizing-calculators','/machine-check','/compare','/configurator','/site-readiness','/build-tracker','/client-area','/client-area/profile','/client-area/configurations','/client-area/requirements','/client-area/verification','/client-area/quotations','/client-area/warranty','/client-area/support','/client-area/maintenance']
        for r in routes:
            await pg.goto(BASE+r); await pg.wait_for_selector('h1')
            h=await pg.inner_text('h1'); check(f'route {r} renders h1 "{h[:40]}"', len(h)>0)
        # 1 requirement builder flow
        await go(BASE+'/requirement-builder'); await pg.evaluate('localStorage.clear()'); await pg.reload()
        await pg.click('text=Next  →'); check('step1 validation error shown', await pg.locator('.field__help', has_text='Choose the workload').count()==1)
        await pg.click('label.chip:has-text("Structural analysis")'); await pg.click('text=Next  →')
        await pg.click('label.chip:has-text("ETABS")'); await pg.click('text=Next  →')
        await pg.fill('input[type=number]','0'); await pg.click('text=Next  →'); check('users validation', await pg.locator('text=Enter at least 1 user').count()==1)
        await pg.fill('input[type=number]','6'); await pg.click('text=Next  →'); await pg.click('text=See my summary')
        check('summary shown', await pg.locator('text=Your requirement summary').count()==1)
        check('summary has estimate cards', await pg.locator('.spec').count()>=4)
        await pg.click('text=Submit to engineer'); await pg.wait_for_selector('text=Submitted to engineer')
        await go(BASE+'/client-area/requirements'); await pg.wait_for_selector('text=SC-REQ-0427'); check('submitted report listed in client area', await pg.locator('text=Requirement report').count()>=1 and await pg.locator('text=SC-REQ-').count()>=1)
        # 2 calculators
        await go(BASE+'/sizing-calculators'); before=await pg.inner_text('.grid.cols-4')
        await pg.fill('input[type=number] >> nth=1','300000'); await pg.click('text=Calculate estimate'); await pg.wait_for_timeout(700); after=await pg.inner_text('.grid.cols-4')
        check('ETABS result changes with input', before!=after)
        await pg.click('button[role=tab]:has-text("CFD")'); check('CFD tab shows CFD inputs', await pg.locator('text=Mesh size').count()==1)
        await pg.fill('input[type=number] >> nth=0','-5'); await pg.click('text=Calculate estimate'); check('calculator validation', await pg.locator('text=greater than 0').count()==1)
        await pg.click('button[role=tab]:has-text("AI")'); await pg.click('text=Calculate estimate'); await pg.wait_for_timeout(700); check('AI tab computes GPU memory', await pg.locator('text=GPU memory').count()>=1)
        # 3 machine check
        await go(BASE+'/machine-check'); await pg.select_option('select >> nth=2','1 TB NVMe SSD'); await pg.fill('input[type=number]','128'); await pg.click('text=Analyse my system'); await pg.wait_for_timeout(700)
        check('machine check: RAM row no longer primary bottleneck after upgrade', await pg.locator('.bn-row:has-text("Memory") >> text=Primary bottleneck').count()==0 and await pg.locator('.bn-row:has-text("Processor") >> text=Primary bottleneck').count()==1)
        # 4 configurator
        await go(BASE+'/configurator'); check('initial config shows PSU failure', await pg.locator('text=Power supply is not compatible').count()==1)
        await pg.click('text=Save configuration'); check('cannot save while failing', await pg.locator('text=Resolve the compatibility issue').count()==1)
        await pg.locator('.alt--rec').get_by_text('Replace').click(); await pg.wait_for_timeout(900)
        check('replace fixes the build', await pg.locator('text=All compatibility checks passed').count()==1)
        await pg.fill('.field:has(label:has-text("Configuration name")) input','Test WS'); await pg.click('aside >> text=Save configuration'); await pg.wait_for_selector('text=View in Client Area')
        await go(BASE+'/client-area/configurations'); await pg.wait_for_selector('h1'); await pg.wait_for_timeout(200); check('saved config appears in client area', await pg.locator('text=Test WS').count()==1)
        await go(BASE+'/configurator'); await pg.click('text=Generate share link'); link=await pg.inner_text('.inline-field span'); check('share link generated', '/c/' in link)
        await go(link.replace('http://localhost:4173',BASE)); check('shared link opens read-only view', await pg.locator('text=view-only').count()==1)
        # incompatibility: change cpu -> socket mismatch
        await go(BASE+'/configurator'); await pg.locator('.part:has-text("Processor") >> text=Change').click(); await pg.select_option('select >> nth=0','r9'); await pg.wait_for_timeout(100)
        check('socket mismatch detected on motherboard', await pg.locator('text=Motherboard is not compatible').count()==1)
        # 5 compare
        await go(BASE+'/compare'); await pg.click('label.chip:has-text("AI")'); await pg.wait_for_timeout(100); check('compare recommends GPU config for AI', await pg.locator('.head:has(h2:has-text("GPU-focused")) >> text=Best match for AI').count()==1)
        # 6 site readiness
        await go(BASE+'/site-readiness'); s0=await pg.inner_text('.big-number'); await pg.select_option('select >> nth=1','Online UPS (2 kVA or more)'); s1=await pg.inner_text('.big-number'); check(f'site score increases ({s0}->{s1})', int(s1[:-1])>int(s0[:-1]))
        # 7 support ticket
        await go(BASE+'/client-area/support'); await pg.click('text=Submit ticket'); check('ticket validation', await pg.locator('text=Add a short subject').count()==1)
        await pg.fill('.field:has(label:has-text("Subject")) input','Test ticket'); await pg.fill('textarea','Something is wrong with the machine'); await pg.click('text=Submit ticket'); await pg.wait_for_selector('text=Ticket T-')
        check('new ticket listed', await pg.locator('button.ticket:has-text("Test ticket")').count()==1)
        await pg.fill('input[aria-label=Reply]','Any update?'); await pg.click('text=Send'); check('reply appears in thread', await pg.locator('.msg:has-text("Any update?")').count()==1)
        # 8 contact
        await go(BASE+'/contact'); await pg.click('text=Send enquiry'); check('contact validation', await pg.locator('text=Please enter your name').count()==1)
        await pg.fill('.field:has(label:has-text("Full name")) input','Sara'); await pg.fill('input[type=email]','sara@x.com'); await pg.fill('textarea','I need a CFD workstation please'); await pg.click('text=Send enquiry'); await pg.wait_for_selector('text=Thank you, Sara')
        # 9 theme persistence
        await go(BASE+'/'); await pg.click('label.theme-toggle'); check('dark theme applied', await pg.evaluate("document.documentElement.getAttribute('data-theme')")=='dark')
        await go(BASE+'/about'); check('theme persists across pages', await pg.evaluate("document.documentElement.getAttribute('data-theme')")=='dark')
        # 10 machines tabs
        await go(BASE+'/machines/clusters'); check('clusters tab lists 4 families', await pg.locator('.family').count()==4)
        await b.close()
    print('\nconsole/page errors:', len(errors))
    for e in errors[:8]: print('  ',e)
    print('FAILED:', fails if fails else 'none')
asyncio.run(main())
