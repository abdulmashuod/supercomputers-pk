"""Accessibility (axe-core) and responsive overflow audit across routes, themes and widths."""
import asyncio, json, sys
from playwright.async_api import async_playwright
BASE = 'http://localhost:4173'
import os
AXE = os.path.join(os.path.dirname(__file__), '..', 'node_modules', 'axe-core', 'axe.min.js')
ROUTES = ['/', '/machines', '/machines/servers', '/machines/workstations/fusion-sim-300', '/solutions/ai-machine-learning', '/how-we-work', '/about', '/contact', '/requirement-builder', '/sizing-calculators', '/machine-check', '/compare', '/configurator', '/site-readiness', '/login', '/register', '/terms']
AUTHED = ['/client-area', '/client-area/support', '/client-area/configurations', '/client-area/profile', '/build-tracker']
async def main():
    issues = []; over = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for theme in ['light', 'dark']:
            ctx = await b.new_context(viewport={'width': 1440, 'height': 900})
            await ctx.add_init_script(f"localStorage.setItem('sc.theme','{theme}'); localStorage.setItem('sc.session', JSON.stringify('demo@supercomputers.pk'));")
            pg = await ctx.new_page()
            for r in ROUTES + AUTHED:
                await pg.goto(BASE + r); await pg.wait_for_selector('h1'); await pg.wait_for_timeout(500)
                await pg.add_script_tag(path=AXE)
                res = await pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa'],rules:{'color-contrast':{enabled:true}}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes[0].target.join(' '),msg:v.nodes[0].failureSummary.split('\\n').slice(0,2).join(' ').slice(0,170)})))")
                for v in res: issues.append((theme, r, v))
            await ctx.close()
            for w in [390, 768]:
                ctx = await b.new_context(viewport={'width': w, 'height': 900})
                await ctx.add_init_script(f"localStorage.setItem('sc.theme','{theme}'); localStorage.setItem('sc.session', JSON.stringify('demo@supercomputers.pk'));")
                pg = await ctx.new_page()
                for r in ROUTES + AUTHED:
                    await pg.goto(BASE + r); await pg.wait_for_selector('h1'); await pg.wait_for_timeout(350)
                    sw = await pg.evaluate('document.documentElement.scrollWidth')
                    if sw > w + 1:
                        off = await pg.evaluate("""()=>{const w=innerWidth;return [...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>w+1&&!e.closest('.scroll-x,nav')&&getComputedStyle(e).position!=='fixed').slice(0,3).map(e=>e.tagName+'.'+String(e.className).slice(0,30))}""")
                        over.append((theme, w, r, sw, off))
                await ctx.close()
        await b.close()
    seen = {}
    for theme, r, v in issues: seen.setdefault((v['id'], v['ex']), []).append((theme, r, v))
    print('AXE violations (unique rule+element):', len(seen))
    for (vid, ex), lst in list(seen.items())[:25]:
        t, r, v = lst[0]; print(f"  [{v['impact']}] {vid} x{len(lst)} e.g. {r} ({t}) {ex} — {v['msg']}")
    print('OVERFLOW:', len(over))
    for o in over[:15]: print('  ', o)
asyncio.run(main())
