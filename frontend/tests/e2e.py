"""End-to-end tests. Run:  npm run build && npm run preview  (in another shell), then  python3 tests/e2e.py"""
import asyncio, sys
from playwright.async_api import async_playwright
BASE = 'http://localhost:4173'
fails = []; errors = []
def check(name, cond):
    print(('PASS ' if cond else 'FAIL ') + name)
    if not cond: fails.append(name)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1440, 'height': 900}); pg = await ctx.new_page()
        pg.on('console', lambda m: errors.append((pg.url, m.text)) if m.type == 'error' and 'ERR_NAME_NOT_RESOLVED' not in m.text and 'Failed to load resource' not in m.text else None)
        pg.on('pageerror', lambda e: errors.append((pg.url, str(e))))
        async def go(u):
            await pg.goto(BASE + u); await pg.wait_for_selector('h1'); await pg.wait_for_timeout(150)
        async def login():
            await go('/login'); await pg.click('text=Fill in'); await pg.click('button:has-text("Sign in")'); await pg.wait_for_selector('text=Welcome back')
        public = ['/', '/machines', '/machines/servers', '/machines/clusters', '/machines/workstations/fusion-sim-300', '/machines/servers/fusion-rack-ai-300', '/machines/clusters/fusion-grid-sim-300', '/solutions/engineering-design', '/solutions/ai-machine-learning', '/solutions/scientific-computation', '/solutions/computational-fluid-dynamics', '/solutions/database-storage', '/solutions/web-application', '/how-we-work', '/about', '/contact', '/requirement-builder', '/sizing-calculators', '/machine-check', '/compare', '/configurator', '/site-readiness', '/login', '/register', '/forgot-password', '/terms', '/privacy']
        for r in public:
            await go(r); check(f'public route {r}', len(await pg.inner_text('h1')) > 0)
        await go('/this-page-does-not-exist'); check('404 page shown', await pg.locator('text=We can’t find that page').count() == 1)
        # ---- auth gating
        for r in ['/client-area', '/client-area/support', '/build-tracker']:
            await pg.goto(BASE + r); await pg.wait_for_selector('h1'); await pg.wait_for_timeout(300)
            check(f'{r} redirects to sign in', '/login?next=' in pg.url)
        # ---- login validation + wrong password + success + redirect back
        await go('/login?next=/build-tracker'); await pg.click('button:has-text("Sign in")'); check('login validation', await pg.locator('text=Enter a valid email address').count() == 1)
        await pg.fill('input[type=email]', 'demo@supercomputers.pk'); await pg.fill('input[type=password]', 'wrongpass'); await pg.click('button:has-text("Sign in")'); await pg.wait_for_selector('[role=alert]')
        check('wrong password rejected', await pg.locator('text=Incorrect email or password').count() == 1)
        await pg.fill('input[type=password]', 'Demo1234!'); await pg.click('button:has-text("Sign in")'); await pg.wait_for_selector('text=Build and burn-in tracker'); await pg.wait_for_timeout(500)
        check('login redirects back to requested page', pg.url.endswith('/build-tracker') and await pg.locator('.stages li').count() == 7)
        check('header shows user chip after login', await pg.locator('.user-chip').count() == 1)
        # ---- client area (demo user has seed data)
        await go('/client-area'); await pg.wait_for_selector('text=Saved configurations'); await pg.wait_for_timeout(500)
        check('overview shows seeded configs', await pg.locator('text=Structural WS – Rev A').count() >= 1)
        # ---- requirement builder submit as logged-in user
        await go('/requirement-builder'); await pg.evaluate('localStorage.removeItem("sc.req"); localStorage.removeItem("sc.req.step")'); await pg.reload(); await pg.wait_for_selector('h1')
        await pg.click('text=Next  →'); check('step1 validation', await pg.locator('.field__help', has_text='Choose the workload').count() == 1)
        await pg.click('label.chip:has-text("Structural analysis")'); await pg.click('text=Next  →'); await pg.click('label.chip:has-text("ETABS")'); await pg.click('text=Next  →')
        await pg.fill('input[type=number]', '0'); await pg.click('text=Next  →'); check('users validation', await pg.locator('text=Enter at least 1 user').count() == 1)
        await pg.fill('input[type=number]', '6'); await pg.click('text=Next  →'); await pg.click('text=See my summary'); check('summary + estimate', await pg.locator('.spec').count() >= 4)
        await pg.click('button:has-text("Submit to engineer")'); await pg.wait_for_selector('text=Submitted to engineer')
        await go('/client-area/requirements'); await pg.wait_for_selector('text=SC-REQ-0427'); check('submitted report listed', await pg.locator('text=SC-REQ-').count() >= 2)
        # ---- calculators + hand-off to configurator
        await go('/sizing-calculators'); before = await pg.inner_text('.grid.cols-4'); await pg.fill('input[type=number] >> nth=1', '300000'); await pg.click('button:has-text("Calculate estimate")'); await pg.wait_for_timeout(700)
        check('ETABS result changes', before != await pg.inner_text('.grid.cols-4'))
        await pg.click('button[role=tab]:has-text("CFD")'); await pg.fill('input[type=number] >> nth=0', '-5'); await pg.click('button:has-text("Calculate estimate")'); check('calculator validation', await pg.locator('text=greater than 0').count() == 1)
        await pg.click('button[role=tab]:has-text("AI")'); await pg.click('button:has-text("Use in configurator")'); await pg.wait_for_selector('text=Starting from your calculator estimate')
        check('estimate carried into configurator', await pg.locator('text=Starting from your calculator estimate').count() == 1)
        # ---- machine -> configurator preset
        await go('/machines/workstations/fusion-ai-300'); await pg.click('text=Configure this machine'); await pg.wait_for_selector('text=Starting from')
        check('machine preset loads (RTX 5090 selected for AI 300)', await pg.locator('.part:has-text("RTX 5090")').count() == 1)
        # ---- configurator fail -> fix -> save -> share modal a11y
        await go('/configurator'); check('initial PSU failure', await pg.locator('text=Power supply is not compatible').count() == 1)
        await pg.click('button:has-text("Save configuration")'); check('cannot save while failing', await pg.locator('text=Resolve the compatibility issue').count() == 1)
        await pg.locator('.alt--rec').get_by_text('Replace').click(); await pg.wait_for_timeout(900); check('replace fixes the build', await pg.locator('text=All compatibility checks passed').count() == 1)
        await pg.fill('.field:has(label:has-text("Configuration name")) input', 'Final WS'); await pg.click('aside button:has-text("Save configuration")'); await pg.wait_for_selector('text=View in Client Area')
        await go('/client-area/configurations'); await pg.wait_for_selector('text=Final WS'); check('saved config in client area', await pg.locator('text=Final WS').count() == 1)
        await pg.locator('.rows > div:has-text("Final WS") >> text=Delete').click(); check('delete asks for confirmation', await pg.locator('[role=dialog]:has-text("Delete this configuration")').count() == 1)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100); check('Escape closes dialog', await pg.locator('[role=dialog]').count() == 0)
        await pg.locator('.rows > div:has-text("Final WS") >> text=Delete').click(); await pg.click('[role=dialog] button:has-text("Delete")'); await pg.wait_for_timeout(600); check('config deleted', await pg.locator('text=Final WS').count() == 0)
        await go('/configurator'); await pg.click('button:has-text("Generate share link")'); check('share dialog opens with focus inside', await pg.evaluate("document.activeElement.closest('[role=dialog]') !== null"))
        for _ in range(8): await pg.keyboard.press('Tab')
        check('focus stays trapped inside dialog', await pg.evaluate("document.activeElement.closest('[role=dialog]') !== null"))
        link = await pg.inner_text('.inline-field span'); await pg.keyboard.press('Escape'); check('focus returns to trigger after close', await pg.evaluate("document.activeElement.textContent.includes('Generate share link')"))
        await go(link.replace('http://localhost:4173', '')); check('shared link opens view-only page', await pg.locator('text=view-only').count() == 1)
        await go('/configurator'); await pg.locator('.part:has-text("Processor") >> text=Change').click(); await pg.select_option('select >> nth=0', 'r9'); check('socket mismatch detected', await pg.locator('text=Motherboard is not compatible').count() == 1)
        # ---- compare with selectable machines
        await go('/compare'); await pg.click('label.chip:has-text("AI")'); check('compare recommends best machine for AI', await pg.locator('.head >> text=Best match for AI').count() == 1)
        await pg.select_option('select >> nth=0', 'fusion-studio-200'); check('machine selector changes column', await pg.locator('.head h2:has-text("Fusion Studio 200")').count() == 1)
        # ---- site readiness, machine check
        await go('/site-readiness'); s0 = await pg.inner_text('.big-number'); await pg.select_option('select >> nth=1', 'Online UPS (2 kVA or more)'); check('site score rises with UPS', int((await pg.inner_text('.big-number'))[:-1]) > int(s0[:-1]))
        await go('/machine-check'); await pg.select_option('select >> nth=2', '1 TB NVMe SSD'); await pg.fill('input[type=number]', '128'); await pg.click('button:has-text("Analyse my system")'); await pg.wait_for_timeout(700)
        check('machine check: RAM no longer primary bottleneck', await pg.locator('.bn-row:has-text("Memory") >> text=Primary bottleneck').count() == 0)
        # ---- support ticket
        await go('/client-area/support'); await pg.wait_for_selector('text=Your tickets'); await pg.click('button:has-text("Submit ticket")'); check('ticket validation', await pg.locator('text=Add a short subject').count() == 1)
        await pg.fill('.field:has(label:has-text("Subject")) input', 'Final test'); await pg.fill('textarea', 'Something is wrong with the machine'); await pg.click('button:has-text("Submit ticket")'); await pg.wait_for_selector('text=Ticket T-')
        check('new ticket listed', await pg.locator('button.ticket:has-text("Final test")').count() == 1)
        await pg.fill('input[aria-label=Reply]', 'Any update?'); await pg.click('button:has-text("Send")'); await pg.wait_for_timeout(400); check('reply appears', await pg.locator('.msg:has-text("Any update?")').count() == 1)
        # ---- sign out then register a fresh account (empty states)
        await pg.click('text=Sign out'); await pg.wait_for_selector('text=Computing systems'); check('signed out', await pg.locator('.user-chip').count() == 0)
        await go('/register'); await pg.click('button:has-text("Create account")'); check('register validation', await pg.locator('text=Please accept the terms').count() == 1)
        await pg.fill('.field:has(label:has-text("Full name")) input', 'Sara Ali'); await pg.fill('input[type=email]', 'demo@supercomputers.pk'); await pg.fill('input[type=password]', 'abc'); await pg.check('.check-line input'); await pg.click('button:has-text("Create account")')
        check('weak password rejected', await pg.locator('text=at least 8 characters with letters and numbers').count() == 1)
        await pg.fill('input[type=password]', 'Strong1234'); await pg.click('button:has-text("Create account")'); await pg.wait_for_selector('[role=alert]'); check('duplicate email rejected', await pg.locator('text=already exists').count() >= 1)
        await pg.fill('input[type=email]', 'sara@example.com'); await pg.click('button:has-text("Create account")'); await pg.wait_for_selector('text=Welcome back, Sara'); await pg.wait_for_timeout(500)
        check('new account shows empty states, not demo data', await pg.locator('text=No saved configurations yet').count() >= 1 and await pg.locator('text=Structural WS').count() == 0)
        await go('/build-tracker'); await pg.wait_for_timeout(400); check('new account has no build', await pg.locator('text=No active build yet').count() >= 1)
        # ---- forgot password, contact, theme
        await go('/forgot-password'); await pg.fill('input[type=email]', 'nobody@x.com'); await pg.click('button:has-text("Send reset link")'); await pg.wait_for_selector('text=If an account exists'); check('forgot password neutral message', True)
        await go('/contact'); await pg.click('button:has-text("Send enquiry")'); check('contact validation', await pg.locator('text=Please enter your name').count() == 1)
        await go('/'); await pg.click('label.theme-toggle'); await go('/about'); check('dark theme persists', await pg.evaluate("document.documentElement.getAttribute('data-theme')") == 'dark')
        check('document title set per page', 'About' in await pg.title())
        await b.close()
    print('\nconsole/page errors:', len(errors))
    for e in errors[:8]: print('  ', e)
    print('FAILED:', fails if fails else 'none'); sys.exit(1 if fails or errors else 0)
asyncio.run(main())
