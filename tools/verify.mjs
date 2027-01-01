import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  parseStrictQuantityInt,
  parseStrictScaledDecimal,
  fmtAudCents,
  fmtSignedAudCents,
  fmtPctFromBps,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeSolarDmoPlan
} = require('../app.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Structural verification only. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions require a visible update control and AU data-region', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="en"[^>]*\bdata-region="AU"/);
  assert.doesNotMatch(page, /class="compare-bars"[^>]*aria-hidden="true"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class AU region UI: [en] locale, complete labels, safe fallback to en', () => {
  assert.deepEqual(Object.keys(messages), ['en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(matchLanguage('en-AU'), 'en');
  assert.equal(matchLanguage('en'), 'en');
  assert.equal(detectLanguage(['en-AU']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
  assert.equal(detectLanguage([], 'fr-FR'), 'en');
});

test('Australia 2026-27 AER DMO & ESC VDO reference prices, GST, Solar FiT & break-even accuracy', () => {
  // 1. Ausgrid NSW default solar profile (3,900 kWh import, 4,500 kWh export)
  const aus = computeSolarDmoPlan();
  assert.equal(aus.ok, true);
  assert.equal(aus.modelKwh, 3900);
  assert.equal(aus.officialRefCents, 189900);
  assert.equal(aus.refGrossCents, 189909);
  assert.equal(aus.solarGrossCents, 171875);
  assert.equal(aus.solarGstCents, 15625);
  assert.equal(aus.solarFitCreditCents, 45000);
  assert.equal(aus.solarNetPayableCents, 126875);
  assert.equal(aus.lowNetPayableCents, 127750);
  assert.equal(aus.solarVsRefBps, -949);
  assert.equal(aus.lowVsRefBps, -2443);
  assert.equal(aus.breakEvenExportKwh, 4366);
  assert.equal(aus.breakEvenStatus, 0);
  assert.equal(aus.cheapestPlan, 'solar');
  assert.equal(aus.savingsVsRunnerUpCents, 875);

  // 2. Break-even boundary: 4,365 kWh -> low wins by 3c; 4,366 kWh -> solar wins by 4c
  const belowBe = computeSolarDmoPlan({ exportKwh: 4365 });
  assert.equal(belowBe.cheapestPlan, 'low');
  assert.equal(belowBe.savingsVsRunnerUpCents, 3);
  const atBe = computeSolarDmoPlan({ exportKwh: 4366 });
  assert.equal(atBe.cheapestPlan, 'solar');
  assert.equal(atBe.savingsVsRunnerUpCents, 4);

  // 3. ESC VDO CitiPower exact 2026-27 flat tariff ($1.2114/day + $0.2596/kWh = $1,480.56, ~A$1,481 headline)
  const citi = computeSolarDmoPlan({
    zone: 'citipower', selectedPlan: 'ref', importKwh: 4000, exportKwh: 0,
    solarSupplyHc: 12114, solarUsageHc: 2596, solarFitHc: 0
  });
  assert.equal(citi.isVdo, true);
  assert.equal(citi.officialRefCents, 148056);
  assert.equal(citi.refSupplyCents, 44216);
  assert.equal(citi.refUsageCents, 103840);
  assert.equal(citi.refGrossCents, 148056);
  assert.equal(citi.solarVsRefBps, 0);

  // 4. ESC VDO Powercor exact 2026-27 flat tariff ($1.3805/day + $0.2822/kWh = $1,632.68, ~A$1,633 headline)
  const pwr = computeSolarDmoPlan({
    zone: 'powercor', selectedPlan: 'ref', importKwh: 4000, exportKwh: 0,
    solarSupplyHc: 13805, solarUsageHc: 2822, solarFitHc: 0
  });
  assert.equal(pwr.isVdo, true);
  assert.equal(pwr.officialRefCents, 163268);
  assert.equal(pwr.refGrossCents, 163268);
  assert.equal(pwr.solarVsRefBps, 0);

  // 5. SAPN 4-decimal Figure 2.1 ceiling (A$2,333.60) beats 180.10c/day + 41.91c/kWh (A$2,333.77)
  const sapnRef = computeSolarDmoPlan({
    zone: 'sapn', selectedPlan: 'ref', importKwh: 4000, exportKwh: 0,
    solarSupplyHc: 18010, solarUsageHc: 4191, solarFitHc: 0,
    lowSupplyHc: 18010, lowUsageHc: 4191, lowFitHc: 0
  });
  assert.equal(sapnRef.refGrossCents, 233360);
  assert.equal(sapnRef.solarGrossCents, 233377);
  assert.equal(sapnRef.cheapestPlan, 'ref');
  assert.equal(sapnRef.savingsVsRunnerUpCents, 17);

  // 6. High solar export credit carryover floors payable at A$0.00 and preserves 10% GST on grid imports
  const carry = computeSolarDmoPlan({ importKwh: 1500, exportKwh: 12000, solarFitHc: 1200 });
  assert.equal(carry.selectedGrossCents, 98675);
  assert.equal(carry.selectedGstCents, 8970);
  assert.equal(carry.selectedFitCreditCents, 144000);
  assert.equal(carry.selectedNetPayableCents, 0);
  assert.equal(carry.selectedCreditCarryoverCents, 45325);

  // 6. Zero import & zero export cleanly charges only 365-day daily supply
  const zeroKwh = computeSolarDmoPlan({ zone: 'citipower', selectedPlan: 'low', importKwh: 0, exportKwh: 0 });
  assert.equal(zeroKwh.selectedUsageCents, 0);
  assert.equal(zeroKwh.selectedFitCreditCents, 0);
  assert.equal(zeroKwh.selectedNetPayableCents, 40150);

  // 7. All 4 presets evaluate cleanly
  for (const preset of Object.values(PRESET_SCENARIOS)) {
    const r = computeSolarDmoPlan(preset);
    assert.equal(r.ok, true);
    assert.ok(r.selectedNetPayableCents >= 0);
  }
});

test('strict numeric parsing & R266 AUD cents formatting (no negative zero)', () => {
  assert.equal(parseStrictQuantityInt('3900', { min: 0, max: 30000 }).value, 3900);
  for (const bad of ['', '-1', '3,900', '3900.5', '30001']) {
    assert.equal(parseStrictQuantityInt(bad, { min: 0, max: 30000 }).ok, false, 'should reject ' + bad);
  }
  assert.equal(parseStrictScaledDecimal('145.00', { digits: 2, min: 5000, max: 40000 }).value, 14500);
  for (const bad of ['', '49.99', '400.01', '145.005', '-1']) {
    assert.equal(parseStrictScaledDecimal(bad, { digits: 2, min: 5000, max: 40000 }).ok, false, 'should reject ' + bad);
  }
  assert.equal(fmtAudCents(126875), 'A$1,268.75');
  assert.equal(fmtSignedAudCents(-45000), '−A$450.00');
  assert.equal(fmtSignedAudCents(0), 'A$0.00');
  assert.equal(fmtPctFromBps(-949), '9.49% less');
  assert.equal(fmtPctFromBps(3396), '33.96% more');
});

test('draft retraction, scenario hash round-trip & default-deny privacy', () => {
  const bad = evaluateRuntimeWithDrafts(DEFAULT_STATE, { importKwh: '99999' });
  assert.equal(bad.ok, false);
  assert.equal(bad.actionsAllowed, false);
  assert.equal(bad.errorDomId, 'importKwhInput');

  const sample = { ...DEFAULT_STATE, zone: 'citipower', selectedPlan: 'low', importKwh: 4200, exportKwh: 3100, solarSupplyHc: 12000, solarUsageHc: 2500, solarFitHc: 850, lowSupplyHc: 9500, lowUsageHc: 2150, lowFitHc: 200 };
  const hash = encodeScenarioHash(sample);
  const parsed = parseScenarioHash(hash);
  assert.deepEqual(parsed, sample);
  assert.equal(parseScenarioHash('#z=invalid&i=4000'), null);
  assert.equal(parseScenarioHash('#i=99999'), null);

  const appCode = read('app.js');
  assert.match(appCode, /if\s*\(\s*isShareAction\s*&&\s*!includePrivateScenario\s*\)/);
  assert.match(appCode, /url:\s*baseUrl/);
  assert.match(appCode, /derivedOutputIds:\s*DERIVED_OUTPUT_IDS/);
  assert.match(appCode, /'traceRuleVal'/);
});

test('LAW_META statutory metadata & Australia/Sydney reviewDue boundary (AEST UTC+10 in July)', () => {
  assert.equal(LAW_META.region, 'AU');
  assert.equal(LAW_META.jurisdiction, 'AU-NEM');
  assert.equal(LAW_META.effectiveFrom, '2026-07-01');
  assert.equal(LAW_META.effectiveTo, '2027-06-30');
  assert.equal(LAW_META.reviewDue, '2027-07-01');
  assert.equal(LAW_META.timeZone, 'Australia/Sydney');

  // Australia/Sydney is AEST (UTC+10) in July: 2027-06-30T14:00:00Z -> 2027-07-01 00:00 AEST
  assert.equal(isLawReviewDue(new Date('2027-06-30T13:59:59Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-06-30T14:00:00Z')), true);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages.en.checkUpdate, 'Check for updates and install');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages.en.fixedVersion, /never updates itself/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const [guard, expected] of [[undefined, 0], [() => true, 1], [() => false, 0], [() => { throw Error('busy'); }, 0]]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id], querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009', webAppCanReload: guard,
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, expected);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  validateDirectoryNames(names, 'au-solar-dmo');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=en'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/au-solar-dmo/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=en&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/au-solar-dmo/');
    assert.equal(u.searchParams.get('t'), 'au-solar-dmo');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///au-solar-dmo/index.html', 'http://localhost/au-solar-dmo/',
    'https://example.org/au-solar-dmo/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:au-solar-dmo:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>fetch(url)</script></body>'), version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>localStorage.clear()</script></body>'), version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const tag of read('index.html').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b[^>]*>/gi)) {
    const src = /\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(tag[0]);
    if (!src) continue;
    const url = src[1] || src[2] || src[3];
    if (/^(?:https?:|data:|\/\/)/i.test(url)) continue;
    const rel = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel) && existsSync(rel), 'Missing or blocked local script: ' + rel);
  }
  for (const f of files) {
    if (f === './') continue;
    const rel = f.split(/[?#]/)[0].replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
