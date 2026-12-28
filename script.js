/* =====================================================================
   MERIDIAN TERMINAL — shared application script (v3)
   Plain JavaScript · no build step · no tracking
   Live market views come from TradingView embeds. Every Meridian
   calculation (planner, option model) runs locally in your browser.
   ===================================================================== */
'use strict';

/* ------------------------------------------------------------------ Config */
const PAGES = [
  { file: 'index.html', name: 'Chart', desc: 'Advanced chart, technicals and news', key: '1', icon: 'chart' },
  { file: 'planner.html', name: 'Planner', desc: 'Position size, risk and reward', key: '2', icon: 'target' },
  { file: 'options.html', name: 'Options', desc: 'Model option chain and order ticket', key: '3', icon: 'layers' },
  { file: 'watchlist.html', name: 'Watchlist', desc: 'Your symbols and live screener', key: '4', icon: 'star' },
  { file: 'markets.html', name: 'Markets', desc: 'Sessions, heatmaps, calendar, news', key: '5', icon: 'globe' },
  { file: 'data-guide.html', name: 'Guide', desc: 'Data sources, methods and shortcuts', key: '6', icon: 'book' }
];

const POPULAR = [
  { s: 'NASDAQ:AAPL', n: 'Apple Inc.' }, { s: 'NASDAQ:NVDA', n: 'NVIDIA Corp.' },
  { s: 'NASDAQ:MSFT', n: 'Microsoft Corp.' }, { s: 'NASDAQ:TSLA', n: 'Tesla Inc.' },
  { s: 'NASDAQ:AMZN', n: 'Amazon.com Inc.' }, { s: 'NASDAQ:META', n: 'Meta Platforms' },
  { s: 'NASDAQ:GOOGL', n: 'Alphabet Inc.' }, { s: 'NASDAQ:AMD', n: 'Advanced Micro Devices' },
  { s: 'BITSTAMP:BTCUSD', n: 'Bitcoin / US Dollar' }, { s: 'BITSTAMP:ETHUSD', n: 'Ethereum / US Dollar' },
  { s: 'BINANCE:SOLUSDT', n: 'Solana / Tether' }, { s: 'FX_IDC:EURUSD', n: 'Euro / US Dollar' },
  { s: 'FX_IDC:USDINR', n: 'US Dollar / Indian Rupee' }, { s: 'FX_IDC:USDJPY', n: 'US Dollar / Japanese Yen' },
  { s: 'OANDA:XAUUSD', n: 'Gold Spot / US Dollar' }, { s: 'FOREXCOM:SPXUSD', n: 'S&P 500 Index' },
  { s: 'FOREXCOM:NSXUSD', n: 'US 100 Index' }, { s: 'BSE:SENSEX', n: 'BSE Sensex' },
  { s: 'NYSE:PLTR', n: 'Palantir Technologies' }, { s: 'NASDAQ:COIN', n: 'Coinbase Global' }
];

/* Sample reference prices used only to pre-fill the planner and option model.
   They are fixed examples, not live quotes — the user can always overwrite them. */
const REFERENCE = {
  AAPL: 225.5, NVDA: 135.8, MSFT: 415.2, TSLA: 215.9, AMZN: 185.3, META: 505.6, GOOGL: 175.4, AMD: 165.25,
  BTCUSD: 65420, ETHUSD: 3450, SOLUSDT: 145.6, EURUSD: 1.0845, USDINR: 83.4, USDJPY: 155.4, XAUUSD: 2350,
  SPXUSD: 5250, NSXUSD: 18400, SENSEX: 74000, PLTR: 25.8, COIN: 245.6
};
const SAMPLE_IV = { BTCUSD: .55, ETHUSD: .62, SOLUSDT: .8, TSLA: .52, NVDA: .48, AMD: .45, COIN: .7, PLTR: .6, EURUSD: .07, USDINR: .04, USDJPY: .09, XAUUSD: .15, SPXUSD: .14, NSXUSD: .18, SENSEX: .13 };

const DEFAULT_WATCHLIST = ['NASDAQ:AAPL', 'NASDAQ:NVDA', 'NASDAQ:MSFT', 'NASDAQ:TSLA', 'BITSTAMP:BTCUSD', 'BITSTAMP:ETHUSD', 'FX_IDC:EURUSD', 'OANDA:XAUUSD'];

const SESSIONS = [
  { id: 'nse', name: 'NSE India', city: 'Mumbai', tz: 'Asia/Kolkata', open: '09:15', close: '15:30' },
  { id: 'tse', name: 'Tokyo SE', city: 'Tokyo', tz: 'Asia/Tokyo', open: '09:00', close: '15:00' },
  { id: 'lse', name: 'London SE', city: 'London', tz: 'Europe/London', open: '08:00', close: '16:30' },
  { id: 'nyse', name: 'NYSE', city: 'New York', tz: 'America/New_York', open: '09:30', close: '16:00' },
  { id: 'crypto', name: 'Crypto', city: 'Global', tz: 'UTC', open: '00:00', close: '24:00', always: true }
];

const ICONS = {
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  book: '<path d="M5 4h10a4 4 0 014 4v12H9a4 4 0 01-4-4z"/><path d="M9 9h6M9 13h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>'
};
const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

const TV_BG = '#0f131c';
const TV_GRID = 'rgba(255,255,255,0.04)';
const STORE = { symbol: 'mt.symbol', interval: 'mt.interval', style: 'mt.style', watchlist: 'mt.watchlist', journal: 'mt.journal' };

const store = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } }
};

/* ------------------------------------------------------------------ State */
const state = {
  page: document.body.dataset.page || 'index.html',
  symbol: 'NASDAQ:AAPL',
  interval: store.get(STORE.interval, '60'),
  chartStyle: store.get(STORE.style, '1'),
  watchlist: store.get(STORE.watchlist, DEFAULT_WATCHLIST)
};

/* ------------------------------------------------------------------ Utils */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tickerOf = sym => String(sym).split(':').pop();
const exchangeOf = sym => String(sym).includes(':') ? String(sym).split(':')[0] : '';
const decimalsFor = p => (Math.abs(p) < 2 ? 4 : 2);
function fmt(n, d) { if (!Number.isFinite(n)) return '—'; return n.toLocaleString('en-US', { minimumFractionDigits: d ?? decimalsFor(n), maximumFractionDigits: d ?? decimalsFor(n) }); }
function money(n, d = 2) { if (!Number.isFinite(n)) return '—'; return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
function compact(n) { return Number.isFinite(n) ? Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : '—'; }
function setText(id, text) { const el = document.getElementById(id); if (el) el.textContent = text; }
function localTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Etc/UTC'; } catch { return 'Etc/UTC'; } }
function hueFor(text) { let h = 0; for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
function seeded(seed) {
  let s = 2166136261;
  for (const ch of seed) s = Math.imul(s ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

function normalizeSymbol(value) {
  const sym = String(value || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z0-9][A-Z0-9:._!/-]{0,59}$/.test(sym)) return null;
  if (sym.includes(':')) return sym;
  const known = POPULAR.find(p => tickerOf(p.s) === sym);
  if (known) return known.s;
  if (sym.endsWith('USDT')) return `BINANCE:${sym}`;
  if (/^(BTC|ETH|XRP|LTC|BCH)USD$/.test(sym)) return `BITSTAMP:${sym}`;
  if (/^[A-Z]{6}$/.test(sym) && /(USD|EUR|JPY|GBP|INR|AUD|CAD|CHF|NZD)/.test(sym.slice(3))) return `FX_IDC:${sym}`;
  return `NASDAQ:${sym}`;
}
function nameFor(sym) { const p = POPULAR.find(x => x.s === sym); return p ? p.n : exchangeOf(sym) || 'Symbol'; }
function referenceFor(sym) { return REFERENCE[tickerOf(sym)] ?? null; }

/* ------------------------------------------------------------------ Toasts */
function toast(message, kind = '') {
  const box = document.getElementById('toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.textContent = message;
  while (box.children.length >= 3) box.firstElementChild.remove();
  box.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 4200);
}

async function copyText(text, message) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const f = document.createElement('textarea'); f.value = text; f.style.position = 'fixed'; f.style.opacity = '0';
    document.body.appendChild(f); f.select(); const ok = document.execCommand('copy'); f.remove();
    if (!ok) return toast('Clipboard access is blocked by the browser.', 'err');
  }
  toast(message, 'ok');
}

/* ------------------------------------------------------------------ TradingView helpers */
function embed(containerId, script, config) {
  const host = document.getElementById(containerId);
  if (!host) return;
  host.innerHTML = '';
  host.classList.add('tradingview-widget-container');
  const inner = document.createElement('div');
  inner.className = 'tradingview-widget-container__widget';
  inner.style.height = '100%';
  host.appendChild(inner);
  const s = document.createElement('script');
  s.src = `https://s3.tradingview.com/external-embedding/embed-widget-${script}.js`;
  s.async = true;
  s.onerror = () => { host.innerHTML = '<div class="widget-unavailable"><strong>Market view unavailable</strong><span>TradingView could not be reached. Check your connection.</span></div>'; };
  s.text = JSON.stringify(Object.assign({ colorTheme: 'dark', isTransparent: true, locale: 'en', width: '100%', height: '100%' }, config));
  host.appendChild(s);
}

function loadTicker() {
  embed('ticker', 'ticker-tape', {
    symbols: [
      { proName: 'FOREXCOM:SPXUSD', title: 'S&P 500' }, { proName: 'FOREXCOM:NSXUSD', title: 'US 100' },
      { proName: 'BSE:SENSEX', title: 'Sensex' }, { proName: 'BITSTAMP:BTCUSD', title: 'Bitcoin' },
      { proName: 'BITSTAMP:ETHUSD', title: 'Ethereum' }, { proName: 'FX_IDC:EURUSD', title: 'EUR/USD' },
      { proName: 'FX_IDC:USDINR', title: 'USD/INR' }, { proName: 'OANDA:XAUUSD', title: 'Gold' },
      { proName: 'NASDAQ:NVDA', title: 'NVIDIA' }, { proName: 'NASDAQ:AAPL', title: 'Apple' }
    ],
    showSymbolLogo: true, displayMode: 'adaptive', height: 46
  });
}

/* ------------------------------------------------------------------ Shell */
function setSymbol(sym, { silent = false } = {}) {
  const n = normalizeSymbol(sym);
  if (!n) { toast('Enter a valid symbol, e.g. NASDAQ:AAPL or BTCUSD.', 'err'); return false; }
  state.symbol = n;
  store.set(STORE.symbol, n);
  const url = new URL(location.href); url.searchParams.set('symbol', n); history.replaceState(null, '', url);
  $$('[data-symbol-label]').forEach(el => { el.textContent = n; });
  setText('page-symbol-name', nameFor(n));
  syncLinks();
  if (!silent) document.dispatchEvent(new CustomEvent('symbolchange', { detail: n }));
  return true;
}
function goChart(sym) {
  const n = normalizeSymbol(sym); if (!n) return;
  if (state.page === 'index.html') { setSymbol(n); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  store.set(STORE.symbol, n);
  location.assign(`index.html?symbol=${encodeURIComponent(n)}`);
}
function goPage(file, sym = state.symbol) { location.assign(`${file}?symbol=${encodeURIComponent(sym)}`); }
function syncLinks() {
  $$('a[data-nav]').forEach(a => { a.href = `${a.dataset.nav}?symbol=${encodeURIComponent(state.symbol)}`; });
}
function shareLink() {
  const url = new URL(location.href); url.searchParams.set('symbol', state.symbol); url.hash = '';
  copyText(url.href, 'Link copied — it opens this view with the same symbol.');
}

/* Market sessions ----------------------------------------------------- */
function zoneParts(tz, date = new Date()) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const p = Object.fromEntries(f.formatToParts(date).map(x => [x.type, x.value]));
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const h = Number(p.hour) % 24;
  return { day: days[p.weekday], h, m: Number(p.minute), s: Number(p.second), label: `${String(h).padStart(2, '0')}:${p.minute}` };
}
const toMin = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
function sessionState(sess, now = new Date()) {
  const z = zoneParts(sess.tz, now);
  if (sess.always) return { open: true, label: z.label, text: 'Trading 24/7', progress: (z.h * 60 + z.m) / 1440 };
  const cur = z.h * 60 + z.m + z.s / 60, o = toMin(sess.open), c = toMin(sess.close);
  const weekday = z.day >= 1 && z.day <= 5;
  if (weekday && cur >= o && cur < c) return { open: true, label: z.label, text: `Closes in ${dur(c - cur)}`, progress: (cur - o) / (c - o) };
  let ahead = 0;
  if (weekday && cur < o) ahead = o - cur;
  else { let d = z.day, n = 0; do { d = (d + 1) % 7; n++; } while (d === 0 || d === 6); ahead = n * 1440 - cur + o; }
  return { open: false, pre: ahead <= 60, label: z.label, text: `Opens in ${dur(ahead)}`, progress: 0 };
}
function dur(min) { min = Math.max(0, Math.round(min)); const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60; return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`; }

function tickClock() {
  const now = new Date();
  const local = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  setText('clock', `${local} ${shortTz()}`);
  setText('sb-time', `Local ${local}`);
  const ny = sessionState(SESSIONS[3], now);
  const pill = $('#session-pill');
  if (pill) {
    pill.querySelector('.dot').className = `dot ${ny.open ? 'open' : ny.pre ? 'pre' : 'closed'}`;
    pill.querySelector('.s-text').textContent = `NYSE ${ny.open ? 'open' : 'closed'} · ${ny.text.replace('Closes in ', '').replace('Opens in ', ny.open ? '' : 'opens ')}`;
    pill.title = `New York Stock Exchange — ${ny.text}. Regular hours only; holidays not included.`;
  }
  renderSessions(now);
}
function shortTz() {
  try { return new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date()).find(p => p.type === 'timeZoneName').value; } catch { return ''; }
}
function renderSessions(now) {
  const box = document.getElementById('sessions');
  if (!box) return;
  if (!box.children.length) {
    box.innerHTML = SESSIONS.map(s => `<div class="session" id="sess-${s.id}"><div class="s-top"><div><div class="s-name">${s.name}</div><div class="s-city">${s.city} · ${s.always ? '24/7' : `${s.open}–${s.close}`}</div></div><span class="chip"><span class="dot"></span><b class="s-badge">—</b></span></div><div class="s-time num">--:--</div><div class="s-state">—</div><div class="s-track"><i style="width:0"></i></div></div>`).join('');
  }
  SESSIONS.forEach(s => {
    const st = sessionState(s, now), el = document.getElementById(`sess-${s.id}`);
    el.classList.toggle('is-open', st.open);
    el.querySelector('.dot').className = `dot ${st.open ? 'open' : st.pre ? 'pre' : 'closed'}`;
    el.querySelector('.s-badge').textContent = st.open ? 'Open' : st.pre ? 'Soon' : 'Closed';
    el.querySelector('.s-time').textContent = st.label;
    el.querySelector('.s-state').textContent = st.text;
    el.querySelector('.s-track i').style.width = `${Math.round(st.progress * 100)}%`;
  });
}
function updateConnection() {
  const el = document.getElementById('sb-conn');
  if (!el) return;
  el.classList.toggle('offline', !navigator.onLine);
  el.innerHTML = `<span class="dot ${navigator.onLine ? 'open' : 'closed'}"></span>${navigator.onLine ? 'Connected' : 'Offline — market views unavailable'}`;
}

/* Command palette ----------------------------------------------------- */
const palette = { items: [], index: 0 };
function openPalette(prefill = '') {
  const dlg = document.getElementById('palette');
  if (!dlg) return;
  if (!dlg.open) dlg.showModal();
  const input = $('#palette-input');
  input.value = prefill;
  renderPalette();
  setTimeout(() => input.focus(), 10);
}
function closePalette() { const d = document.getElementById('palette'); if (d?.open) d.close(); }
function paletteData(q) {
  const query = q.trim().toLowerCase();
  const items = [];
  const typed = normalizeSymbol(q);
  const syms = [...new Set([...state.watchlist, ...POPULAR.map(p => p.s)])]
    .filter(s => !query || s.toLowerCase().includes(query) || nameFor(s).toLowerCase().includes(query))
    .slice(0, query ? 8 : 6);
  const exact = typed && syms.includes(typed);
  const typedItem = { group: 'Load symbol', title: `Open ${typed}`, sub: 'Load this exact symbol on the chart', ico: tickerOf(typed || '').slice(0, 4), run: () => goChart(typed) };
  if (query && typed && !exact && !syms.length) items.push(typedItem);
  syms.forEach(s => items.push({ group: state.watchlist.includes(s) ? 'Watchlist' : 'Symbols', title: tickerOf(s), sub: `${nameFor(s)} · ${exchangeOf(s)}`, ico: tickerOf(s).slice(0, 4), run: () => goChart(s) }));
  if (query && typed && !exact && syms.length) items.push(typedItem);
  PAGES.filter(p => !query || (p.name + ' ' + p.desc).toLowerCase().includes(query))
    .forEach(p => items.push({ group: 'Go to', title: p.name, sub: p.desc, svg: p.icon, kbd: `G ${p.key}`, run: () => goPage(p.file) }));
  if (!query || 'share copy link'.includes(query)) items.push({ group: 'Actions', title: 'Copy share link', sub: 'Link to this view with the current symbol', svg: 'arrow', run: shareLink });
  if (state.page === 'index.html' && (!query || 'focus mode fullscreen'.includes(query))) items.push({ group: 'Actions', title: 'Toggle focus mode', sub: 'Hide side panels and give the chart the full width', svg: 'chart', kbd: 'F', run: toggleFocus });
  return items;
}
function renderPalette() {
  const list = $('#palette-list');
  palette.items = paletteData($('#palette-input').value);
  palette.index = 0;
  if (!palette.items.length) { list.innerHTML = '<li class="palette-group">No matches — type a full symbol like NSE:RELIANCE</li>'; return; }
  let last = '';
  list.innerHTML = palette.items.map((it, i) => {
    const head = it.group !== last ? `<li class="palette-group" role="presentation">${esc(it.group)}</li>` : '';
    last = it.group;
    const ico = it.svg ? icon(it.svg) : esc(it.ico);
    return `${head}<li class="palette-item" role="option" id="pi-${i}" data-i="${i}" aria-selected="${i === 0}"><span class="pi-ico">${ico}</span><span class="pi-main"><strong>${esc(it.title)}</strong><span>${esc(it.sub)}</span></span>${it.kbd ? `<span class="kbd">${it.kbd}</span>` : ''}</li>`;
  }).join('');
}
function movePalette(delta) {
  if (!palette.items.length) return;
  palette.index = (palette.index + delta + palette.items.length) % palette.items.length;
  $$('.palette-item').forEach(el => el.setAttribute('aria-selected', String(Number(el.dataset.i) === palette.index)));
  document.getElementById(`pi-${palette.index}`)?.scrollIntoView({ block: 'nearest' });
}
function runPalette(i = palette.index) { const it = palette.items[i]; if (!it) return; closePalette(); it.run(); }
function initPalette() {
  const input = $('#palette-input');
  if (!input) return;
  input.addEventListener('input', renderPalette);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); movePalette(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); movePalette(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); runPalette(); }
  });
  $('#palette-list').addEventListener('click', e => { const li = e.target.closest('.palette-item'); if (li) runPalette(Number(li.dataset.i)); });
  $('#palette').addEventListener('click', e => { if (e.target.id === 'palette') closePalette(); });
}

/* Keyboard shortcuts --------------------------------------------------- */
let gPressed = 0;
function initShortcuts() {
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.key === '/') { e.preventDefault(); openPalette(); return; }
    if (e.key.toLowerCase() === 'g') { gPressed = Date.now(); return; }
    if (Date.now() - gPressed < 1200) { const p = PAGES.find(x => x.key === e.key); if (p) { gPressed = 0; goPage(p.file); return; } }
    if (state.page === 'index.html' && e.key.toLowerCase() === 'f') toggleFocus();
    // Typing a letter starts a symbol search, like pro terminals do.
    if (/^[a-z]$/i.test(e.key) && state.page === 'index.html' && e.key.toLowerCase() !== 'f' && e.key.toLowerCase() !== 'g') { e.preventDefault(); openPalette(e.key.toUpperCase()); }
  });
}

/* ================================================================== CHART PAGE */
let tvChart = null;
function loadAdvancedChart() {
  const box = document.getElementById('tv-chart');
  if (!box) return;
  box.innerHTML = '';
  if (typeof TradingView === 'undefined') {
    box.innerHTML = '<div class="widget-unavailable"><strong>Chart unavailable</strong><span>TradingView could not load. Check your connection.</span><button class="btn btn-sm" type="button" onclick="retryChart()">Retry</button></div>';
    return;
  }
  tvChart = new TradingView.widget({
    autosize: true, symbol: state.symbol, interval: state.interval, timezone: localTz(), theme: 'dark', style: state.chartStyle,
    locale: 'en', enable_publishing: false, allow_symbol_change: false, save_image: true, hide_side_toolbar: false,
    withdateranges: true, details: false, calendar: false, container_id: 'tv-chart',
    backgroundColor: TV_BG, gridColor: TV_GRID, toolbar_bg: TV_BG,
    studies: ['Volume@tv-basicstudies', 'RSI@tv-basicstudies'],
    overrides: { 'mainSeriesProperties.candleStyle.upColor': '#16c784', 'mainSeriesProperties.candleStyle.downColor': '#f0455a', 'mainSeriesProperties.candleStyle.borderUpColor': '#16c784', 'mainSeriesProperties.candleStyle.borderDownColor': '#f0455a', 'mainSeriesProperties.candleStyle.wickUpColor': '#16c784', 'mainSeriesProperties.candleStyle.wickDownColor': '#f0455a' }
  });
}
function retryChart() {
  const s = document.createElement('script'); s.src = 'https://s3.tradingview.com/tv.js';
  s.onload = loadAdvancedChart; s.onerror = () => toast('TradingView is still unreachable.', 'err');
  document.head.appendChild(s);
}
function loadSymbolWidgets() {
  embed('tv-quote', 'symbol-info', { symbol: state.symbol, height: 168 });
  embed('tv-ta', 'technical-analysis', { symbol: state.symbol, interval: intervalForTA(), showIntervalTabs: true, displayMode: 'single' });
  embed('tv-profile', 'symbol-profile', { symbol: state.symbol });
  embed('tv-news', 'timeline', { feedMode: 'symbol', symbol: state.symbol, displayMode: 'regular' });
}
function intervalForTA() { return { '1': '1m', '5': '5m', '15': '15m', '60': '1h', '240': '4h', 'D': '1D', 'W': '1W' }[state.interval] || '1h'; }
function renderRail() {
  const rail = document.getElementById('rail');
  if (!rail) return;
  rail.innerHTML = state.watchlist.map(s => `<button type="button" class="rail-btn ${s === state.symbol ? 'active' : ''}" data-sym="${esc(s)}"><span class="t">${esc(tickerOf(s))}</span><span class="x">${esc(exchangeOf(s))}</span></button>`).join('')
    + `<button type="button" class="rail-btn rail-add" onclick="openPalette()">${icon('plus', '')} </button>`;
  $$('.rail-btn[data-sym]', rail).forEach(b => b.addEventListener('click', () => setSymbol(b.dataset.sym)));
  const addBtn = $('.rail-add svg', rail); if (addBtn) { addBtn.style.width = '16px'; addBtn.style.height = '16px'; }
  const inList = state.watchlist.includes(state.symbol);
  const star = document.getElementById('star-btn');
  if (star) { star.setAttribute('aria-pressed', String(inList)); star.querySelector('span').textContent = inList ? 'In watchlist' : 'Add to watchlist'; star.querySelector('svg').style.fill = inList ? 'currentColor' : 'none'; }
}
function toggleWatch(sym = state.symbol) {
  if (state.watchlist.includes(sym)) { state.watchlist = state.watchlist.filter(s => s !== sym); toast(`${tickerOf(sym)} removed from watchlist.`); }
  else { state.watchlist = [...state.watchlist, sym].slice(-40); toast(`${tickerOf(sym)} added to watchlist.`, 'ok'); }
  store.set(STORE.watchlist, state.watchlist);
  renderRail(); renderWatchlist();
}
function toggleFocus() {
  document.body.classList.toggle('focus-mode');
  const on = document.body.classList.contains('focus-mode');
  $('#focus-btn')?.setAttribute('aria-pressed', String(on));
  toast(on ? 'Focus mode on — press F to exit.' : 'Focus mode off.');
}
function initChartPage() {
  $$('#interval-seg button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.v === state.interval));
    b.addEventListener('click', () => { state.interval = b.dataset.v; store.set(STORE.interval, state.interval); $$('#interval-seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); loadAdvancedChart(); embed('tv-ta', 'technical-analysis', { symbol: state.symbol, interval: intervalForTA(), showIntervalTabs: true, displayMode: 'single' }); });
  });
  $$('#style-seg button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.v === state.chartStyle));
    b.addEventListener('click', () => { state.chartStyle = b.dataset.v; store.set(STORE.style, state.chartStyle); $$('#style-seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); loadAdvancedChart(); });
  });
  document.addEventListener('symbolchange', () => { loadAdvancedChart(); loadSymbolWidgets(); renderRail(); });
  loadAdvancedChart(); loadSymbolWidgets(); renderRail();
}

/* ================================================================== PLANNER */
const plan = { dir: 'long' };
function initPlanner() {
  $$('#dir-toggle button').forEach(b => b.addEventListener('click', () => {
    if (plan.dir === b.dataset.dir) return;
    plan.dir = b.dataset.dir;
    $$('#dir-toggle button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    // Mirror stop and target around the entry so the scenario stays valid.
    const e = num('p-entry'), s = num('p-stop'), t = num('p-target');
    if ([e, s, t].every(Number.isFinite)) { setVal('p-stop', round(2 * e - s, e)); setVal('p-target', round(2 * e - t, e)); }
    calcPlan();
  }));
  ['p-balance', 'p-risk', 'p-entry', 'p-stop', 'p-target', 'p-fee'].forEach(id => document.getElementById(id).addEventListener('input', calcPlan));
  $('#p-template').addEventListener('change', renderPine);
  $('#p-tf').addEventListener('change', renderPine);
  document.addEventListener('symbolchange', () => { prefillPlan(); });
  const savedBal = store.get('mt.balance', null); if (savedBal) setVal('p-balance', savedBal);
  prefillPlan(); renderJournal();
}
const num = id => { const el = document.getElementById(id); return el && el.value !== '' ? Number(el.value) : NaN; };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const round = (v, ref) => Number(v.toFixed(decimalsFor(ref)));
function prefillPlan() {
  const ref = referenceFor(state.symbol);
  const note = document.getElementById('p-ref-note');
  if (ref) {
    const long = plan.dir === 'long';
    setVal('p-entry', ref); setVal('p-stop', round(ref * (long ? .98 : 1.02), ref)); setVal('p-target', round(ref * (long ? 1.05 : .95), ref));
    if (note) note.textContent = `Prices pre-filled from a fixed sample reference for ${tickerOf(state.symbol)} (${fmt(ref)}), not a live quote. Enter your own levels from the chart.`;
  } else {
    ['p-entry', 'p-stop', 'p-target'].forEach(id => setVal(id, ''));
    if (note) note.textContent = `No sample reference for ${tickerOf(state.symbol)}. Read your entry, stop and target off the chart.`;
  }
  calcPlan();
}
function calcPlan() {
  const bal = num('p-balance'), riskPct = num('p-risk'), e = num('p-entry'), s = num('p-stop'), t = num('p-target'), fee = Number.isFinite(num('p-fee')) ? num('p-fee') : 0;
  const err = document.getElementById('p-error');
  const long = plan.dir === 'long';
  let msg = '';
  if (!(bal > 0)) msg = 'Account balance must be greater than zero.';
  else if (!(riskPct > 0 && riskPct <= 100)) msg = 'Risk per trade must be between 0 and 100%.';
  else if (![e, s, t].every(v => v > 0)) msg = 'Enter positive entry, stop and target prices.';
  else if (long && !(s < e && t > e)) msg = 'For a long trade the stop must be below entry and the target above it.';
  else if (!long && !(s > e && t < e)) msg = 'For a short trade the stop must be above entry and the target below it.';
  err.textContent = msg;
  $('#save-plan').disabled = !!msg;
  if (bal > 0) store.set('mt.balance', bal);
  if (msg) { ['r-size', 'r-value', 'r-risk', 'r-reward', 'r-rr', 'r-win', 'r-lev', 'r-1r', 'r-2r', 'r-3r'].forEach(id => setText(id, '—')); drawLadder(); setVerdict(); renderPine(); return null; }

  const perUnit = Math.abs(e - s), riskAmt = bal * riskPct / 100;
  const feePerUnit = (e + s) * fee / 100; // round-trip fee at stop
  const units = riskAmt / (perUnit + feePerUnit);
  const value = units * e, reward = units * Math.abs(t - e) - units * (e + t) * fee / 100;
  const rr = reward / riskAmt, win = 1 / (1 + rr);
  const sign = long ? 1 : -1;
  setText('r-size', units >= 100 ? compact(units) + ' units' : fmt(units, units < 1 ? 4 : 2) + ' units');
  setText('r-value', money(value));
  setText('r-risk', money(riskAmt));
  setText('r-reward', money(reward));
  setText('r-rr', `${rr.toFixed(2)} R`);
  setText('r-win', `${(win * 100).toFixed(1)}%`);
  setText('r-lev', `${(value / bal).toFixed(2)}×`);
  setText('r-1r', fmt(e + sign * perUnit)); setText('r-2r', fmt(e + sign * perUnit * 2)); setText('r-3r', fmt(e + sign * perUnit * 3));
  const bar = $('#rr-bar'); if (bar) bar.innerHTML = `<i class="r" style="width:${100 / (1 + Math.max(rr, 0))}%"></i><i class="g" style="flex:1"></i>`;
  drawLadder(e, s, t, long);
  setVerdict(rr, value / bal);
  renderPine();
  return { bal, riskPct, e, s, t, units, rr, riskAmt, reward, long };
}
function setVerdict(rr, lev) {
  const v = document.getElementById('verdict');
  if (!v) return;
  if (!Number.isFinite(rr)) { v.className = 'verdict'; v.innerHTML = 'Complete the inputs to see the trade profile.'; return; }
  let cls = 'bad', text = `<strong>Thin edge.</strong> At ${rr.toFixed(2)}R you must win more than ${(100 / (1 + rr)).toFixed(0)}% of trades just to break even.`;
  if (rr >= 2) { cls = 'good'; text = `<strong>Healthy asymmetry.</strong> ${rr.toFixed(2)}R means one win covers ${Math.floor(rr)} losses at this size.`; }
  else if (rr >= 1.2) { cls = 'mid'; text = `<strong>Workable.</strong> ${rr.toFixed(2)}R needs a win rate above ${(100 / (1 + rr)).toFixed(0)}% to be profitable.`; }
  if (lev > 1) text += ` Position is ${lev.toFixed(1)}× your balance — this needs margin or leverage.`;
  v.className = `verdict ${cls}`; v.innerHTML = text;
}
function drawLadder(e, s, t, long) {
  const svg = document.getElementById('ladder');
  if (!svg) return;
  if (![e, s, t].every(Number.isFinite)) { svg.innerHTML = '<text x="50%" y="50%" fill="#6b778f" font-size="12" text-anchor="middle">Waiting for valid levels</text>'; return; }
  const W = 200, H = 300, pad = 26;
  const hi = Math.max(e, s, t), lo = Math.min(e, s, t), span = hi - lo || 1;
  const y = v => pad + (hi - v) / span * (H - pad * 2);
  const zone = (a, b, color) => `<rect x="44" y="${Math.min(y(a), y(b))}" width="${W - 60}" height="${Math.abs(y(a) - y(b))}" fill="${color}" rx="6"/>`;
  const line = (v, color, label) => `<line x1="40" x2="${W - 12}" y1="${y(v)}" y2="${y(v)}" stroke="${color}" stroke-width="1.5" stroke-dasharray="${label === 'ENTRY' ? '0' : '4 3'}"/><text x="${W - 16}" y="${y(v) - 6}" fill="${color}" font-size="10" font-weight="700" text-anchor="end" font-family="Inter">${label}</text><text x="36" y="${y(v) + 4}" fill="#a3adc2" font-size="10" text-anchor="end" font-family="JetBrains Mono">${fmt(v)}</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = zone(e, t, 'rgba(22,199,132,.16)') + zone(e, s, 'rgba(240,69,90,.16)') +
    line(t, '#16c784', 'TARGET') + line(s, '#f0455a', 'STOP') + line(e, '#5b8cff', 'ENTRY') +
    `<path d="M${W / 2 + 10} ${y(e)} L${W / 2 + 10} ${y(t) + (long ? 8 : -8)}" stroke="#16c784" stroke-width="2" marker-end="url(#ah)"/>` +
    `<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#16c784"/></marker></defs>`;
}
function savePlan() {
  const r = calcPlan(); if (!r) return;
  const j = store.get(STORE.journal, []);
  j.unshift({ id: Date.now(), at: new Date().toISOString(), symbol: state.symbol, dir: r.long ? 'long' : 'short', entry: r.e, stop: r.s, target: r.t, units: r.units, risk: r.riskAmt, rr: r.rr });
  store.set(STORE.journal, j.slice(0, 200));
  renderJournal(); toast('Plan saved to your journal on this device.', 'ok');
}
function deletePlan(id) { store.set(STORE.journal, store.get(STORE.journal, []).filter(x => x.id !== id)); renderJournal(); }
function loadPlan(id) {
  const p = store.get(STORE.journal, []).find(x => x.id === id); if (!p) return;
  setSymbol(p.symbol, { silent: true });
  plan.dir = p.dir; $$('#dir-toggle button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.dir === p.dir)));
  setVal('p-entry', p.entry); setVal('p-stop', p.stop); setVal('p-target', p.target); calcPlan();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function renderJournal() {
  const body = document.getElementById('journal-body'); if (!body) return;
  const j = store.get(STORE.journal, []);
  setText('journal-count', `${j.length} saved`);
  body.innerHTML = j.length ? j.map(p => `<tr><td>${new Date(p.at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td><strong>${esc(tickerOf(p.symbol))}</strong></td><td><span class="badge ${p.dir}">${p.dir.toUpperCase()}</span></td><td>${fmt(p.entry)}</td><td class="down">${fmt(p.stop)}</td><td class="up">${fmt(p.target)}</td><td>${fmt(p.units, 2)}</td><td>${money(p.risk)}</td><td>${p.rr.toFixed(2)}R</td><td><span class="row-actions"><button class="link-btn" onclick="loadPlan(${p.id})">Load</button><button class="link-btn danger" onclick="deletePlan(${p.id})">Delete</button></span></td></tr>`).join('')
    : '<tr class="empty-row"><td colspan="10">No saved plans yet. Size a trade above and press “Save to journal”.</td></tr>';
}
function exportJournal() {
  const j = store.get(STORE.journal, []);
  if (!j.length) return toast('Your journal is empty.');
  const rows = [['date', 'symbol', 'direction', 'entry', 'stop', 'target', 'units', 'risk_usd', 'reward_risk'], ...j.map(p => [p.at, p.symbol, p.dir, p.entry, p.stop, p.target, p.units.toFixed(4), p.risk.toFixed(2), p.rr.toFixed(2)])];
  const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'meridian-journal.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
function renderPine() {
  const out = document.getElementById('pine'); if (!out) return;
  const strat = $('#p-template').value, tf = $('#p-tf').value, long = plan.dir === 'long';
  const c = {
    EMA: ['ta.crossover(fast, slow)', 'ta.crossunder(fast, slow)'],
    RSI: ['ta.crossover(rsi, 30)', 'ta.crossunder(rsi, 70)'],
    BRK: ['ta.crossover(close, ta.highest(high, 20)[1])', 'ta.crossunder(close, ta.lowest(low, 20)[1])'],
    MACD: ['ta.crossover(macdLine, signalLine)', 'ta.crossunder(macdLine, signalLine)']
  }[strat];
  const e = num('p-entry'), s = num('p-stop'), t = num('p-target');
  const levels = [e, s, t].every(Number.isFinite) ? `\nhline(${e}, "Entry", color=color.new(color.blue, 0))\nhline(${s}, "Stop", color=color.new(color.red, 0), linestyle=hline.style_dashed)\nhline(${t}, "Target", color=color.new(color.green, 0), linestyle=hline.style_dashed)` : '';
  out.textContent = `//@version=5
// Meridian Terminal — educational ${long ? 'long' : 'short'} setup template (${tf}).
// Signals are conditions, not predictions. Verify before use.
indicator("Meridian ${strat} ${long ? 'Long' : 'Short'}", overlay=true)
fast = ta.ema(close, 9)
slow = ta.ema(close, 21)
rsi  = ta.rsi(close, 14)
[macdLine, signalLine, _] = ta.macd(close, 12, 26, 9)
setup = ${long ? c[0] : c[1]} and barstate.isconfirmed
plot(fast, "EMA 9",  color=color.new(#5b8cff, 0))
plot(slow, "EMA 21", color=color.new(#8b5cf6, 0))${levels}
plotshape(setup, "Setup", ${long ? 'shape.triangleup' : 'shape.triangledown'}, ${long ? 'location.belowbar' : 'location.abovebar'}, color=${long ? 'color.green' : 'color.red'}, size=size.small)
alertcondition(setup, "Meridian setup", "Meridian ${strat} ${long ? 'long' : 'short'} condition on {{ticker}}")`;
}

/* ================================================================== OPTIONS (Black–Scholes model) */
const RATE = 0.045;
function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return s * y; }
const N = x => .5 * (1 + erf(x / Math.SQRT2));
const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
function bs(S, K, T, r, v, call) {
  if (T <= 0 || v <= 0) { const intr = Math.max(0, call ? S - K : K - S); return { price: intr, delta: call ? (S > K ? 1 : 0) : (S < K ? -1 : 0), gamma: 0, theta: 0, vega: 0 }; }
  const sq = Math.sqrt(T), d1 = (Math.log(S / K) + (r + v * v / 2) * T) / (v * sq), d2 = d1 - v * sq, disc = Math.exp(-r * T);
  const price = call ? S * N(d1) - K * disc * N(d2) : K * disc * N(-d2) - S * N(-d1);
  const delta = call ? N(d1) : N(d1) - 1;
  const gamma = npdf(d1) / (S * v * sq);
  const theta = (-(S * npdf(d1) * v) / (2 * sq) - (call ? 1 : -1) * r * K * disc * N(call ? d2 : -d2)) / 365;
  const vega = S * npdf(d1) * sq / 100;
  return { price, delta, gamma, theta, vega };
}
function strikeStep(p) { if (p < 2) return .01; if (p < 10) return .25; if (p < 50) return 1; if (p < 200) return 2.5; if (p < 500) return 5; if (p < 2000) return 10; if (p < 10000) return 50; return 500; }
const opt = { chain: [], ticket: null };
function initOptions() {
  const sel = $('#o-exp');
  const today = new Date();
  for (let i = 0; i < 8; i++) {
    const d = new Date(today); const add = ((5 - today.getDay() + 7) % 7 || 7) + i * 7; d.setDate(today.getDate() + add);
    const iso = d.toISOString().slice(0, 10);
    sel.insertAdjacentHTML('beforeend', `<option value="${iso}" data-days="${add}">${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · ${add}d</option>`);
  }
  ['o-spot', 'o-iv'].forEach(id => $('#' + id).addEventListener('input', renderChain));
  ['o-exp', 'o-range'].forEach(id => $('#' + id).addEventListener('change', renderChain));
  document.addEventListener('symbolchange', prefillOptions);
  $('#t-qty').addEventListener('input', updateTicket);
  $$('#t-side button').forEach(b => b.addEventListener('click', () => { $$('#t-side button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); opt.ticket.side = b.dataset.side; updateTicket(); }));
  $('#ticket').addEventListener('click', e => { if (e.target.id === 'ticket') $('#ticket').close(); });
  prefillOptions();
}
function prefillOptions() {
  const ref = referenceFor(state.symbol);
  setVal('o-spot', ref ?? '');
  setVal('o-iv', Math.round((SAMPLE_IV[tickerOf(state.symbol)] ?? .3) * 100));
  renderChain();
}
function renderChain() {
  const body = $('#chain-body');
  const S = num('o-spot'), iv = num('o-iv') / 100, days = Number($('#o-exp').selectedOptions[0]?.dataset.days || 7), range = Number($('#o-range').value);
  const T = days / 365;
  if (!(S > 0) || !(iv > 0)) {
    body.innerHTML = '<tr class="empty-row"><td colspan="13">Enter a positive underlying price and implied volatility to build the model chain.</td></tr>';
    ['o-atm-iv', 'o-move', 'o-pcr', 'o-maxpain', 'o-days'].forEach(id => setText(id, '—'));
    return;
  }
  const step = strikeStep(S), atm = Math.round(S / step) * step;
  const rnd = seeded(`${state.symbol}|${$('#o-exp').value}`);
  const rows = [];
  for (let i = -range; i <= range; i++) {
    const K = Number((atm + i * step).toFixed(4)); if (K <= 0) continue;
    const m = Math.log(K / S);
    const vol = Math.max(.02, iv * (1 + .9 * m * m * 10 - .35 * m)); // gentle smile + put skew
    const c = bs(S, K, T, RATE, vol, true), p = bs(S, K, T, RATE, vol, false);
    const w = Math.exp(-(m * m) / (2 * Math.pow(Math.max(iv * Math.sqrt(T), .01) * 1.6, 2)));
    const cOI = Math.round((800 + rnd() * 9000) * w * (K >= S ? 1.25 : .8)), pOI = Math.round((800 + rnd() * 9000) * w * (K <= S ? 1.25 : .8));
    rows.push({ K, vol, c, p, cOI, pOI, cVol: Math.round(cOI * (.08 + rnd() * .3)), pVol: Math.round(pOI * (.08 + rnd() * .3)) });
  }
  opt.chain = rows;
  const maxOI = Math.max(...rows.flatMap(r => [r.cOI, r.pOI]), 1);
  const spread = px => Math.max(.01, px * .025);
  const d = decimalsFor(S) > 2 ? 4 : 2;
  const dl = x => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2);
  let spotDrawn = false;
  body.innerHTML = rows.map((r, idx) => {
    const cItm = r.K < S, pItm = r.K > S, isAtm = Math.abs(r.K - atm) < 1e-9;
    const next = rows[idx + 1];
    const spotAfter = !spotDrawn && next && r.K <= S && next.K > S; if (spotAfter) spotDrawn = true;
    const cb = Math.max(0, r.c.price - spread(r.c.price) / 2), ca = r.c.price + spread(r.c.price) / 2;
    const pb = Math.max(0, r.p.price - spread(r.p.price) / 2), pa = r.p.price + spread(r.p.price) / 2;
    const C = cItm ? 'itm-c' : '', P = pItm ? 'itm-p' : '';
    return `<tr class="${isAtm ? 'atm' : ''} ${spotAfter ? 'spot-line' : ''}">
      <td class="${C} oi-cell oi-call"><i class="oi-bar" style="width:${(r.cOI / maxOI * 100).toFixed(0)}%"></i><span>${compact(r.cOI)}</span></td>
      <td class="${C}">${compact(r.cVol)}</td>
      <td class="${C}">${(r.vol * 100).toFixed(1)}%</td>
      <td class="${C}">${dl(r.c.delta)}</td>
      <td class="${C}"><button type="button" class="q-btn bid" onclick="openTicket('CALL',${idx},'sell')" aria-label="Sell call ${r.K} at bid ${cb.toFixed(2)}">${cb.toFixed(2)}</button></td>
      <td class="${C}"><button type="button" class="q-btn ask" onclick="openTicket('CALL',${idx},'buy')" aria-label="Buy call ${r.K} at ask ${ca.toFixed(2)}">${ca.toFixed(2)}</button></td>
      <td class="strike">${fmt(r.K, d)}</td>
      <td class="${P}"><button type="button" class="q-btn bid" onclick="openTicket('PUT',${idx},'sell')" aria-label="Sell put ${r.K} at bid ${pb.toFixed(2)}">${pb.toFixed(2)}</button></td>
      <td class="${P}"><button type="button" class="q-btn ask" onclick="openTicket('PUT',${idx},'buy')" aria-label="Buy put ${r.K} at ask ${pa.toFixed(2)}">${pa.toFixed(2)}</button></td>
      <td class="${P}">${dl(r.p.delta)}</td>
      <td class="${P}">${(r.vol * 100).toFixed(1)}%</td>
      <td class="${P}">${compact(r.pVol)}</td>
      <td class="${P} oi-cell oi-put"><i class="oi-bar" style="width:${(r.pOI / maxOI * 100).toFixed(0)}%"></i><span>${compact(r.pOI)}</span></td></tr>`;
  }).join('');
  // Summary metrics
  const totC = rows.reduce((a, r) => a + r.cOI, 0), totP = rows.reduce((a, r) => a + r.pOI, 0);
  let best = null;
  rows.forEach(({ K: P }) => { const pain = rows.reduce((a, r) => a + r.cOI * Math.max(0, P - r.K) + r.pOI * Math.max(0, r.K - P), 0); if (!best || pain < best.pain) best = { P, pain }; });
  const atmRow = rows.find(r => Math.abs(r.K - atm) < 1e-9) || rows[Math.floor(rows.length / 2)];
  setText('o-days', `${days} days`);
  setText('o-atm-iv', `${(atmRow.vol * 100).toFixed(1)}%`);
  setText('o-move', `±${fmt(S * atmRow.vol * Math.sqrt(T))}`);
  setText('o-move-pct', `±${(atmRow.vol * Math.sqrt(T) * 100).toFixed(2)}% by expiry (1σ)`);
  setText('o-pcr', (totP / totC).toFixed(2));
  setText('o-maxpain', fmt(best.P, d));
  const wrap = $('.chain-wrap'), atmEl = $('.chain tr.atm');
  if (wrap && atmEl) wrap.scrollTop = Math.max(0, atmEl.offsetTop - wrap.clientHeight / 2 + atmEl.offsetHeight / 2);
}
function openTicket(type, idx, side) {
  const r = opt.chain[idx]; if (!r) return;
  const g = type === 'CALL' ? r.c : r.p;
  const sp = Math.max(.01, g.price * .025) / 2;
  opt.ticket = { type, K: r.K, side, bid: Math.max(0, g.price - sp), ask: g.price + sp, greeks: g, vol: r.vol };
  $$('#t-side button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.side === side)));
  setText('t-contract', `${tickerOf(state.symbol)} ${fmt(r.K)} ${type}`);
  setText('t-exp', $('#o-exp').selectedOptions[0].textContent);
  $('#t-contract').className = type === 'CALL' ? 'up' : 'down';
  setText('t-delta', g.delta.toFixed(3)); setText('t-gamma', g.gamma.toFixed(4)); setText('t-theta', g.theta.toFixed(3)); setText('t-vega', g.vega.toFixed(3));
  setVal('t-qty', 1);
  updateTicket();
  $('#ticket').showModal();
}
function updateTicket() {
  const t = opt.ticket; if (!t) return;
  const qty = Number($('#t-qty').value), ok = Number.isInteger(qty) && qty >= 1 && qty <= 500;
  $('#t-qty').setCustomValidity(ok ? '' : 'Whole number from 1 to 500');
  $('#t-confirm').disabled = !ok;
  const buy = t.side === 'buy', prem = buy ? t.ask : t.bid, mult = 100 * (ok ? qty : 1);
  const be = t.type === 'CALL' ? t.K + prem : t.K - prem;
  setText('t-price', `${buy ? 'Ask' : 'Bid'} ${prem.toFixed(2)}`);
  setText('t-cost', ok ? `${buy ? 'Debit ' : 'Credit '}${money(prem * mult)}` : 'Invalid quantity');
  setText('t-be', fmt(be));
  const maxLoss = buy ? prem * mult : (t.type === 'PUT' ? (t.K - prem) * mult : Infinity);
  const maxGain = buy ? (t.type === 'CALL' ? Infinity : (t.K - prem) * mult) : prem * mult;
  setText('t-maxloss', Number.isFinite(maxLoss) ? money(maxLoss) : 'Unlimited');
  setText('t-maxgain', Number.isFinite(maxGain) ? money(maxGain) : 'Unlimited');
  const cb = $('#t-confirm'); cb.className = `btn ${buy ? 'btn-up' : 'btn-down'}`; cb.textContent = `${buy ? 'Buy' : 'Sell'} ${ok ? qty : ''} · simulate`;
  drawPayoff(t, prem, mult, buy);
}
function drawPayoff(t, prem, mult, buy) {
  const svg = $('#payoff'); const S = num('o-spot'); if (!svg || !(S > 0)) return;
  const W = 480, H = 170, pad = 14, lo = Math.min(S, t.K) * .8, hi = Math.max(S, t.K) * 1.2, n = 80;
  const pts = [...Array(n + 1)].map((_, i) => { const x = lo + (hi - lo) * i / n; const intr = t.type === 'CALL' ? Math.max(0, x - t.K) : Math.max(0, t.K - x); return [x, (buy ? intr - prem : prem - intr) * mult]; });
  const ys = pts.map(p => p[1]), ymax = Math.max(...ys, 1), ymin = Math.min(...ys, -1);
  const X = x => pad + (x - lo) / (hi - lo) * (W - pad * 2), Y = y => pad + (ymax - y) / (ymax - ymin) * (H - pad * 2);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
  const zero = Y(0);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><clipPath id="cu"><rect x="0" y="0" width="${W}" height="${zero}"/></clipPath><clipPath id="cd"><rect x="0" y="${zero}" width="${W}" height="${H - zero}"/></clipPath></defs>
    <path d="${path} L${X(hi)} ${zero} L${X(lo)} ${zero}Z" fill="rgba(22,199,132,.18)" clip-path="url(#cu)"/>
    <path d="${path} L${X(hi)} ${zero} L${X(lo)} ${zero}Z" fill="rgba(240,69,90,.18)" clip-path="url(#cd)"/>
    <line x1="${pad}" x2="${W - pad}" y1="${zero}" y2="${zero}" stroke="#263045"/>
    <line x1="${X(S)}" x2="${X(S)}" y1="${pad}" y2="${H - pad}" stroke="#5b8cff" stroke-dasharray="3 3"/>
    <text x="${X(S) + 4}" y="${pad + 9}" fill="#5b8cff" font-size="10" font-family="Inter" font-weight="700">SPOT</text>
    <path d="${path}" fill="none" stroke="#e8ecf4" stroke-width="2"/>
    <text x="${W - pad}" y="${H - 4}" fill="#6b778f" font-size="10" text-anchor="end" font-family="Inter">P/L at expiry vs. underlying price</text>`;
}
function confirmTicket() {
  const t = opt.ticket; $('#ticket').close();
  toast(`Simulated ${t.side} of ${$('#t-qty').value} × ${tickerOf(state.symbol)} ${fmt(t.K)} ${t.type}. No order was sent.`, 'ok');
}

/* ================================================================== WATCHLIST */
function renderWatchlist() {
  const list = document.getElementById('wl-list'); if (!list) return;
  setText('wl-count', `${state.watchlist.length} symbols`);
  list.innerHTML = state.watchlist.length ? state.watchlist.map((s, i) => {
    const t = tickerOf(s), h = hueFor(t);
    return `<li class="wl-item ${s === state.symbol ? 'current' : ''}"><span class="wl-avatar" style="background:linear-gradient(135deg,hsl(${h} 70% 45%),hsl(${(h + 40) % 360} 70% 35%))">${esc(t.slice(0, 3))}</span>
      <span class="wl-name"><strong>${esc(t)}</strong><span>${esc(nameFor(s))} · ${esc(exchangeOf(s))}</span></span>
      <span class="wl-act">
        <button class="mini-btn" title="Open chart" aria-label="Open ${esc(t)} chart" onclick="goChart('${esc(s)}')">${icon('chart')}</button>
        <button class="mini-btn" title="Plan a trade" aria-label="Plan ${esc(t)} trade" onclick="goPage('planner.html','${esc(s)}')">${icon('target')}</button>
        <button class="mini-btn" title="Move up" aria-label="Move ${esc(t)} up" onclick="moveWatch(${i},-1)" ${i === 0 ? 'disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg></button>
        <button class="mini-btn del" title="Remove" aria-label="Remove ${esc(t)}" onclick="removeWatch('${esc(s)}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </span></li>`;
  }).join('') : '<li class="muted" style="padding:24px;text-align:center">Your watchlist is empty. Add a symbol above.</li>';
  loadQuotes();
}
function addWatch(e) {
  e.preventDefault();
  const input = $('#wl-input'), n = normalizeSymbol(input.value);
  if (!n) return toast('Enter a valid symbol, e.g. NSE:TCS or ETHUSD.', 'err');
  if (state.watchlist.includes(n)) return toast(`${tickerOf(n)} is already in your watchlist.`);
  state.watchlist = [...state.watchlist, n]; store.set(STORE.watchlist, state.watchlist);
  input.value = ''; renderWatchlist(); toast(`${tickerOf(n)} added.`, 'ok');
}
function removeWatch(s) { state.watchlist = state.watchlist.filter(x => x !== s); store.set(STORE.watchlist, state.watchlist); renderWatchlist(); }
function moveWatch(i, d) { const w = [...state.watchlist]; const j = i + d; if (j < 0 || j >= w.length) return;[w[i], w[j]] = [w[j], w[i]]; state.watchlist = w; store.set(STORE.watchlist, w); renderWatchlist(); }
function resetWatch() { state.watchlist = [...DEFAULT_WATCHLIST]; store.set(STORE.watchlist, state.watchlist); renderWatchlist(); toast('Watchlist reset to defaults.'); }
let quotesTimer;
function loadQuotes() {
  if (!document.getElementById('tv-quotes')) return;
  clearTimeout(quotesTimer);
  quotesTimer = setTimeout(() => embed('tv-quotes', 'market-quotes', {
    showSymbolLogo: true,
    symbolsGroups: [{ name: 'My watchlist', symbols: state.watchlist.map(s => ({ name: s, displayName: tickerOf(s) })) }]
  }), 250);
}
function loadScreener(market) {
  $$('#screener-seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === market)));
  const cfg = { market, defaultColumn: 'overview', showToolbar: true };
  if (market === 'crypto') Object.assign(cfg, { screener_type: 'crypto_mkt', displayCurrency: 'USD', defaultScreen: 'general' });
  else Object.assign(cfg, { defaultScreen: market === 'forex' ? 'general' : 'most_capitalized' });
  embed('tv-screener', 'screener', cfg);
}
function initWatchlist() {
  renderWatchlist();
  $$('#screener-seg button').forEach(b => b.addEventListener('click', () => loadScreener(b.dataset.v)));
  loadScreener('america');
}

/* ================================================================== MARKETS */
function loadHeatmap(kind) {
  $$('#heat-seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === kind)));
  if (kind === 'crypto') embed('tv-heatmap', 'crypto-coins-heatmap', { dataSource: 'Crypto', blockSize: 'market_cap_calc', blockColor: 'change', hasTopBar: false, isDataSetEnabled: false, isZoomEnabled: true, hasSymbolTooltip: true });
  else embed('tv-heatmap', 'stock-heatmap', { dataSource: kind, grouping: 'sector', blockSize: 'market_cap_basic', blockColor: 'change', exchanges: [], hasTopBar: false, isDataSetEnabled: false, isZoomEnabled: true, hasSymbolTooltip: true });
}
function initMarkets() {
  embed('tv-overview', 'market-overview', {
    dateRange: '12M', showChart: true, showSymbolLogo: true, showFloatingTooltip: true,
    plotLineColorGrowing: '#16c784', plotLineColorFalling: '#f0455a', belowLineFillColorGrowing: 'rgba(22,199,132,0.12)', belowLineFillColorFalling: 'rgba(240,69,90,0.12)',
    belowLineFillColorGrowingBottom: 'rgba(22,199,132,0)', belowLineFillColorFallingBottom: 'rgba(240,69,90,0)', gridLineColor: 'rgba(255,255,255,0)', scaleFontColor: '#6b778f', symbolActiveColor: 'rgba(91,140,255,0.12)',
    tabs: [
      { title: 'Indices', symbols: [{ s: 'FOREXCOM:SPXUSD', d: 'S&P 500' }, { s: 'FOREXCOM:NSXUSD', d: 'US 100' }, { s: 'FOREXCOM:DJI', d: 'Dow 30' }, { s: 'BSE:SENSEX', d: 'Sensex' }, { s: 'INDEX:NKY', d: 'Nikkei 225' }, { s: 'INDEX:DEU40', d: 'DAX' }] },
      { title: 'Crypto', symbols: [{ s: 'BITSTAMP:BTCUSD', d: 'Bitcoin' }, { s: 'BITSTAMP:ETHUSD', d: 'Ethereum' }, { s: 'BINANCE:SOLUSDT', d: 'Solana' }, { s: 'BINANCE:BNBUSDT', d: 'BNB' }, { s: 'BITSTAMP:XRPUSD', d: 'XRP' }] },
      { title: 'Forex', symbols: [{ s: 'FX_IDC:EURUSD', d: 'EUR/USD' }, { s: 'FX_IDC:GBPUSD', d: 'GBP/USD' }, { s: 'FX_IDC:USDJPY', d: 'USD/JPY' }, { s: 'FX_IDC:USDINR', d: 'USD/INR' }, { s: 'FX_IDC:AUDUSD', d: 'AUD/USD' }] },
      { title: 'Commodities', symbols: [{ s: 'OANDA:XAUUSD', d: 'Gold' }, { s: 'OANDA:XAGUSD', d: 'Silver' }, { s: 'TVC:USOIL', d: 'WTI Crude' }, { s: 'TVC:UKOIL', d: 'Brent' }, { s: 'TVC:NATURALGAS', d: 'Natural Gas' }] }
    ]
  });
  loadHeatmap('SPX500');
  $$('#heat-seg button').forEach(b => b.addEventListener('click', () => loadHeatmap(b.dataset.v)));
  embed('tv-events', 'events', { importanceFilter: '0,1', countryFilter: 'us,eu,gb,jp,cn,in' });
  embed('tv-timeline', 'timeline', { feedMode: 'all_symbols', displayMode: 'regular' });
  embed('tv-fx', 'forex-cross-rates', { currencies: ['USD', 'EUR', 'GBP', 'JPY', 'INR', 'AUD'] });
}

/* ================================================================== BOOT */
document.addEventListener('DOMContentLoaded', () => {
  const fromUrl = normalizeSymbol(new URLSearchParams(location.search).get('symbol') || '');
  setSymbol(fromUrl || store.get(STORE.symbol, 'NASDAQ:AAPL'), { silent: true });
  loadTicker();
  initPalette();
  initShortcuts();
  tickClock(); setInterval(tickClock, 1000);
  updateConnection(); addEventListener('online', updateConnection); addEventListener('offline', updateConnection);
  setText('year', new Date().getFullYear());
  ({ 'index.html': initChartPage, 'planner.html': initPlanner, 'options.html': initOptions, 'watchlist.html': initWatchlist, 'markets.html': initMarkets }[state.page] || (() => { }))();
});