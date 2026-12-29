#!/usr/bin/env node
/**
 * 데모 확인 시험: site/ 를 하위 경로(/x/y/)로 띄우고 브라우저로 소개 페이지·두 데모를 연다.
 * 아무 계정으로 로그인해서 주 화면이 뜨는지, 페이지 오류·실패한 요청이 없는지 본다.
 * 원본(싱글관제·멀티관제)이 바뀌어 데모의 가짜 서버와 맞지 않게 되면 여기서 걸린다.
 *
 *   node scripts/smoke_test.cjs [--only single|fleet] [--shots <폴더>]
 * Playwright 가 필요하다 (CI: npm ci && npx playwright install --with-deps chromium).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { serve, login, BASE_PATH } = require('./lib/demo_server.cjs');

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const shots = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;

const pose = (page) => page.evaluate(() => fetch('/nav').then((r) => r.json()).then((d) => ({ x: d.translation.x, y: d.translation.y })));
const moved = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** 로그인 화면에 "아무 글자나" 안내가 보이고, 들어오면 사라지는지 */
async function loginWithHint(page, bar) {
  await page.locator('input[type="password"]:visible').first().waitFor({ timeout: 20000 });
  await page.locator(`${bar} .login`).waitFor({ timeout: 5000 });
  await login(page);
  await page.waitForFunction(() => !location.hash.includes('login'), null, { timeout: 20000 });
  await page.locator(`${bar} .login`).waitFor({ state: 'hidden', timeout: 5000 });
}

/** 데모 안내 상자가 원본 화면의 버튼·링크를 가리지 않는지. 상태 창 안의 것은 내려서 보일 수 있으면 된다 */
async function barClear(page, bar) {
  const covered = [];
  const look = async (label) => {
    await page.waitForTimeout(700); // 창 여닫는 움직임이 끝날 때까지
    const found = await page.evaluate((sel) => {
      const box = document.querySelector(sel);
      const hit = (el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1 || getComputedStyle(el).visibility === 'hidden') return false;
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!at && box.contains(at);
      };
      const names = [];
      for (const el of document.querySelectorAll('button, a[href], [role="button"], input')) {
        // 지도 위 표시(위치 점·로봇)는 지도를 끌어 옮기면 되므로 보지 않는다
        if (box.contains(el) || el.closest('.leaflet-marker-pane') || !hit(el)) continue;
        if (el.closest('.v-navigation-drawer--left')) { el.scrollIntoView({ block: 'center' }); if (!hit(el)) continue; }
        names.push((el.getAttribute('aria-label') || el.textContent.trim() || el.id || el.className).slice(0, 40));
      }
      return names;
    }, bar);
    if (found.length) covered.push(`${label}: ${found.join(', ')}`);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `bar${bar}-${label}.png`) }); }
  };
  if (await page.locator(`${bar}.min`).count()) throw new Error('첫 화면에서 데모 안내가 펴져 있지 않음');
  await look('넓은 화면, 폄');
  await page.setViewportSize({ width: 1024, height: 768 });
  await look('태블릿');
  await page.setViewportSize({ width: 390, height: 800 });
  await look('휴대폰');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator(`${bar} button`).click();
  await look('넓은 화면, 접음');
  if (covered.length) throw new Error(`데모 안내가 버튼을 가림 (${covered.join(' / ')})`);
}

const CASES = [
  {
    name: 'landing', path: '',
    async check(page) { await page.locator('#demo a[href="fleet/"]').waitFor(); await page.locator('#demo a[href="single/"]').waitFor(); },
  },
  {
    name: 'single', path: 'single/',
    async check(page) {
      await loginWithHint(page, '#tetra-demo-banner');
      await page.getByText('비상정지').first().waitFor({ timeout: 20000 });
      // 원본 목업(사무실 지도, 원을 도는 로봇)이 아니라 멀티관제와 같은 창고 현장으로 바꿔 끼워졌는지 (demos/single/world)
      const world = await page.evaluate(async () => {
        const json = (p) => fetch(p).then((r) => r.json());
        const [nav, map, locations] = await Promise.all([json('/nav'), json('/map'), json('/location')]);
        return { x: nav.translation.x, y: nav.translation.y, width: map.info.width, names: locations.map((l) => l.location_name) };
      });
      if (world.width !== 800 || !world.names.includes('충전소 1') || !world.names.includes('출고장 1')) throw new Error(`창고 지도·장소가 아님: ${JSON.stringify({ width: world.width, names: world.names })}`);
      if (!(world.x > 1 && world.x < 39 && world.y > 1 && world.y < 23)) throw new Error(`로봇이 창고 안에 있지 않음: (${world.x}, ${world.y})`);
      // 고장 난 로봇처럼 시작하지 않는지 (원본 목업의 시험용 오류가 새지 않게)
      await page.waitForTimeout(3000);
      if (await page.locator('#header-error-chip').isVisible()) throw new Error('오류 표시가 켜진 채 시작함');
      await barClear(page, '#tetra-demo-banner');
      // 비상정지: 누르면 멈춰 있고 이동도 받지 않으며, 풀면 버튼이 돌아온다
      const stop = page.locator('#header-emergency-stop');
      await stop.click();
      await page.locator('#header-emergency-stop.emergency-latched').waitFor({ timeout: 5000 });
      const from = await pose(page);
      await page.waitForTimeout(5000);
      const to = await pose(page);
      if (moved(from, to) > 0.01) throw new Error(`비상정지 뒤에도 움직임: ${JSON.stringify(from)} → ${JSON.stringify(to)}`);
      const state = await page.evaluate(() => fetch('/nav/activity').then((r) => r.json()));
      if (!state.emergency_stop) throw new Error('비상정지 상태가 유지되지 않음');
      if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'single-estop.png') }); }
      // 푸는 것은 1.5초 길게 눌러야 한다 (한 번 눌러 풀리던 예전 판에서도 손을 뗄 때 풀린다)
      await stop.click({ delay: 2000 });
      await page.locator('#header-emergency-stop:not(.emergency-latched)').waitFor({ timeout: 5000 });
    },
  },
  {
    name: 'fleet', path: 'fleet/',
    async check(page, origin) {
      await loginWithHint(page, '#tetra-demo-ribbon');
      await page.waitForFunction(() => location.hash.includes('/monitor'), null, { timeout: 20000 });
      await page.getByText('TETRA-', { exact: false }).first().waitFor({ timeout: 20000 });
      await barClear(page, '#tetra-demo-ribbon');
      // 메뉴를 하나씩 모두 눌러, 데모 주소를 벗어나지 않고 "화면 일부를 그리지 못했습니다" 띠가 없는지 본다
      const menu = page.locator('[data-tour="app-navigation"] a.v-list-item');
      const count = await menu.count();
      if (count < 10) throw new Error(`메뉴가 너무 적음 (${count})`);
      const home = new URL(page.url()).pathname;
      // 처음 하나에서 멈추지 않고 끝까지 눌러, 고칠 화면을 한 번에 보인다
      const broken = [];
      let errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().split('\n')[0].slice(0, 160)); });
      for (let i = 0; i < count; i++) {
        const href = await menu.nth(i).getAttribute('href');
        errors = [];
        await menu.nth(i).click();
        const arrived = await page.waitForFunction((h) => location.hash.split('?')[0] === h.slice(h.indexOf('#')), href, { timeout: 10000 }).then(() => true, () => false);
        if (!arrived) broken.push(`${href} 로 가지 않음`);
        await page.waitForTimeout(900);
        if (new URL(page.url()).pathname !== home) throw new Error(`메뉴 ${href} 를 누르니 데모를 벗어남: ${page.url()}`);
        if (await page.getByText('화면 일부를 그리지 못했습니다').count()) {
          broken.push(`${href} (${errors[0] ?? '까닭 모름'})`);
          await page.goto(`${origin}${BASE_PATH}fleet/#/monitor/home`);
          await page.reload();
          await menu.first().or(page.locator('input[type="password"]:visible')).first().waitFor({ timeout: 20000 });
          if (await page.locator('input[type="password"]:visible').count()) { await login(page); await menu.first().waitFor({ timeout: 20000 }); }
        }
        if (shots && href.endsWith('/monitor/map')) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'fleet-map.png') }); }
      }
      if (broken.length) throw new Error(`깨진 화면: ${broken.join(', ')}`);
      await menu.first().click();
    },
  },
];

(async () => {
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let failed = 0;
  for (const c of CASES) {
    if (only && c.name !== 'landing' && c.name !== only) continue;
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const problems = [];
    page.on('pageerror', (e) => problems.push(`페이지 오류: ${e.message}`));
    page.on('response', (r) => { if (r.url().startsWith(origin) && r.status() >= 400) problems.push(`${r.status()} ${r.url().slice(origin.length)}`); });
    page.on('requestfailed', (r) => { if (r.url().startsWith(origin)) problems.push(`요청 실패 ${r.url().slice(origin.length)}`); });
    try {
      await page.goto(origin + BASE_PATH + c.path, { waitUntil: 'domcontentloaded' });
      await c.check(page, origin);
      await page.waitForTimeout(4000); // 실시간 갱신이 몇 번 돌 때까지
    } catch (e) {
      problems.push(`확인 실패: ${e.message.split('\n')[0]}`);
    }
    if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${c.name}.png`) }); }
    if (problems.length) { failed++; console.log(`✗ ${c.name}\n  - ${problems.join('\n  - ')}`); }
    else console.log(`✓ ${c.name}`);
    await page.close();
  }
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})();
