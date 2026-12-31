'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-paro-check.language';
const stateKey = 'es-paro-check.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  baseReguladora: 1800,
  daysWorked: 1080,
  children: '0',
  jornadaPct: 100
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const rawV2 = localStorage.getItem('es-paro-check.state.v2');
    if (rawV2) {
      const parsedV2 = JSON.parse(rawV2);
      const projected = projectStateV2ToV1(parsedV2);
      if (projected && projected.lossless && projected.v1State) {
        return normalizeConfig(projected.v1State);
      }
    }
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  return '€' + Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatEurWhole(amount) {
  return '€' + Math.round(Number(amount || 0)).toLocaleString('en-US');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-paro-check', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(res) {
  const svg = el('paroSvg');
  if (!svg) return;
  const W = 640;
  const H = 210;
  const pad = { top: 24, right: 16, bottom: 26, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const ceiling = Math.max(1650, res.caps.maxCap * 1.15, res.phase1Monthly * 1.15);
  const yMax = Math.ceil(ceiling / 300) * 300;
  const yOf = val => pad.top + (1 - Math.min(yMax, Math.max(0, val)) / yMax) * plotH;

  const nodes = [];

  // Horizontal gridlines
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const val = Math.round((yMax / steps) * i);
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, '€' + val));
  }

  // 24-month bars
  const slotW = plotW / 24;
  const barW = Math.max(10, slotW - 4);
  const baseLineY = yOf(0);
  for (const item of res.timeline) {
    const x = pad.left + (item.month - 1) * slotW + (slotW - barW) / 2;
    if (item.active) {
      const y = yOf(item.gross);
      const h = Math.max(2, baseLineY - y);
      nodes.push(svgEl('rect', {
        x: x.toFixed(1),
        y: y.toFixed(1),
        width: barW.toFixed(1),
        height: h.toFixed(1),
        rx: 3,
        fill: item.phase === 1 ? '#2f5746' : '#5a806f'
      }));
    } else {
      const refH = Math.max(14, baseLineY - yOf(Math.max(res.caps.minCap, 400)));
      nodes.push(svgEl('rect', {
        x: x.toFixed(1),
        y: (baseLineY - refH).toFixed(1),
        width: barW.toFixed(1),
        height: refH.toFixed(1),
        rx: 3,
        fill: 'none',
        stroke: '#d6d3c7',
        'stroke-width': 1,
        'stroke-dasharray': '2 2'
      }));
    }
    if (item.month === 1 || item.month % 6 === 0 || item.month === 4) {
      nodes.push(svgEl('text', {
        x: (x + barW / 2).toFixed(1),
        y: H - 8,
        'text-anchor': 'middle',
        fill: item.active ? '#252f28' : '#7b847d',
        'font-size': 10.5,
        'font-weight': item.active ? 600 : 400
      }, 'M' + item.month));
    }
  }

  // IPREM max cap line
  const maxY = yOf(res.caps.maxCap);
  nodes.push(svgEl('line', {
    x1: pad.left, y1: maxY, x2: W - pad.right, y2: maxY,
    stroke: '#9a5b13', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'
  }));
  nodes.push(svgEl('text', {
    x: W - pad.right - 2, y: Math.max(14, maxY - 5),
    'text-anchor': 'end', fill: '#9a5b13', 'font-size': 10.5, 'font-weight': 600
  }, 'Max €' + Math.round(res.caps.maxCap)));

  // IPREM min cap line
  const minY = yOf(res.caps.minCap);
  nodes.push(svgEl('line', {
    x1: pad.left, y1: minY, x2: W - pad.right, y2: minY,
    stroke: '#8a8578', 'stroke-width': 1, 'stroke-dasharray': '3 3'
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = computeParo(state);
  state = res.config;

  // R130 / R196: Subtle amber notice when past LAW_META.reviewDue (calculations stay open)
  const reviewBanner = el('lawReviewNotice');
  if (reviewBanner) {
    const notice = res.reviewNotice || checkReviewStatus(new Date());
    reviewBanner.hidden = !notice.due;
    if (notice.due) {
      reviewBanner.textContent = t.lawReviewNotice.replace('{date}', LAW_META.reviewDue);
    }
  }

  // Status pill
  const pill = el('statusPill');
  const statusLabels = {
    eligible: t.statusEligible,
    capped: t.statusCapped,
    floored: t.statusFloored,
    ineligible: t.statusIneligible
  };
  pill.dataset.status = res.status;
  pill.textContent = statusLabels[res.status];

  // Hero card
  el('heroMonthly').textContent = formatEur(res.phase1Monthly);
  el('heroDuration').textContent = res.duration.eligible
    ? t.durationSummary
        .replace('{months}', String(res.duration.months))
        .replace('{days}', String(res.duration.paroDays))
    : t.durationIneligible;

  el('heroPhase2Value').textContent = res.duration.eligible
    ? (res.duration.phase2Months > 0 ? formatEur(res.phase2Monthly) + ' ' + t.perMonth : t.heroPhase2None)
    : '—';

  el('heroNetLine').textContent = res.duration.eligible
    ? t.heroNetLabel
        .replace('{net}', res.phase1NetMonthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
        .replace('{total}', res.totalGross.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
    : t.heroIneligibleHint;

  // Inputs sync
  const baseInput = el('baseReg');
  if (document.activeElement !== baseInput) baseInput.value = String(state.baseReguladora);
  syncAmountRange(el('baseRange'), state.baseReguladora, 300, Math.min(6000, Math.max(4900, state.baseReguladora + 25)), 25);

  const daysInput = el('daysWorked');
  if (document.activeElement !== daysInput) daysInput.value = String(state.daysWorked);
  el('daysRange').value = String(Math.min(2340, Math.max(0, state.daysWorked)));

  const nextHint = el('nextBracketHint');
  if (!res.duration.eligible) {
    nextHint.textContent = res.duration.daysToNext === 1
      ? t.nextBracketNeedOne
      : t.nextBracketNeed.replace('{d}', String(res.duration.daysToNext));
  } else if (res.duration.nextBracketDays) {
    nextHint.textContent = t.nextBracketAdd
      .replace('{d}', String(res.duration.daysToNext))
      .replace('{m}', String(res.duration.nextMonths));
  } else {
    nextHint.textContent = t.nextBracketMax;
  }

  // Pills & segmented states
  for (const btn of document.querySelectorAll('[data-days]')) {
    const d = Number(btn.dataset.days);
    const active = d === 2160
      ? state.daysWorked >= 2160
      : state.daysWorked >= d && state.daysWorked < d + 180;
    btn.setAttribute('aria-pressed', String(active));
  }
  for (const btn of document.querySelectorAll('[data-children]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.children === state.children));
  }
  for (const btn of document.querySelectorAll('[data-jornada]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.jornada) === state.jornadaPct));
  }

  el('capsSummary').textContent = t.capsSummary
    .replace('{pct}', String(state.jornadaPct))
    .replace('{min}', Math.round(res.caps.minCap).toLocaleString('en-US'))
    .replace('{max}', Math.round(res.caps.maxCap).toLocaleString('en-US'));

  // Breakdown grid
  el('bdPhase1').textContent = formatEur(res.phase1Monthly);
  el('bdPhase2').textContent = res.duration.phase2Months > 0 ? formatEur(res.phase2Monthly) : '—';
  el('bdTotalGross').textContent = formatEurWhole(res.totalGross);
  el('bdNetEst').textContent = formatEur(res.phase1NetMonthly);

  renderChart(res);
}

function updateBase(next) {
  state = normalizeConfig({ ...state, baseReguladora: next });
  saveState();
  render();
}

el('baseDown').onclick = () => updateBase(state.baseReguladora - 100);
el('baseUp').onclick = () => updateBase(state.baseReguladora + 100);
el('baseReg').oninput = () => {
  const v = Number(el('baseReg').value);
  if (Number.isFinite(v) && v >= 300) updateBase(v);
};
el('baseReg').onblur = () => { el('baseReg').value = String(state.baseReguladora); };
el('baseRange').oninput = () => updateBase(Number(el('baseRange').value));

function updateDays(next) {
  state = normalizeConfig({ ...state, daysWorked: next });
  saveState();
  render();
}

el('daysDown').onclick = () => updateDays(Math.max(0, state.daysWorked - 180));
el('daysUp').onclick = () => updateDays(Math.min(3600, state.daysWorked + 180));
el('daysWorked').oninput = () => {
  const v = Number(el('daysWorked').value);
  if (Number.isFinite(v) && v >= 0) updateDays(v);
};
el('daysWorked').onblur = () => { el('daysWorked').value = String(state.daysWorked); };
el('daysRange').oninput = () => updateDays(Number(el('daysRange').value));

for (const btn of document.querySelectorAll('[data-days]')) {
  btn.onclick = () => updateDays(Number(btn.dataset.days));
}

for (const btn of document.querySelectorAll('[data-children]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, children: btn.dataset.children });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-jornada]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, jornadaPct: Number(btn.dataset.jornada) });
    saveState();
    render();
  };
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeParo(state);
  const kidsLabel = state.children === '2' ? '2+' : state.children;
  const p2Text = res.duration.phase2Months > 0
    ? formatEur(res.phase2Monthly) + ' ' + t.perMonth
    : t.heroPhase2None;
  const text = t.summaryTemplate
    .replace('{base}', state.baseReguladora.toFixed(2))
    .replace('{days}', String(state.daysWorked))
    .replace('{kids}', kidsLabel)
    .replace('{pct}', String(state.jornadaPct))
    .replace('{months}', String(res.duration.months))
    .replace('{paroDays}', String(res.duration.paroDays))
    .replace('{p1}', res.phase1Monthly.toFixed(2))
    .replace('{p1net}', res.phase1NetMonthly.toFixed(2))
    .replace('{p2}', p2Text)
    .replace('{total}', res.totalGross.toFixed(2));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}
