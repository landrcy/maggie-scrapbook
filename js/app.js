// Maggie — A Paper Archive (2024–2026)
// Oversized minimalist physical paper book with 3D turning leaves, true interactive drag-to-peel corners,
// full-screen specimen loupe, and 944-photo Back-Pocket archive drawer.

import { ARTWORKS, MILESTONE_PHOTOS, CHAPTERS } from './data.js';
import { buildSpreadContent } from './renderSpreads.js';
import { paperAudio } from './audio.js';
import { initPeelables, bindPeelDelegation, applyPeelVisual, animatePeelTo } from './peel.js';

const $ = (id) => document.getElementById(id);

const FINISH_LABELS = {
  'paper-rag': 'Cotton Rag',
  'paper-riso': 'Risograph',
  'paper-cyano': 'Cyanotype',
  'paper-charcoal': 'Charcoal',
  'paper-sepia': 'Sepia',
};

const STORAGE_KEY = 'maggie_paper_archive_pinned_v2';

function fmtDate(iso) {
  if (!iso) return 'Archive Frame';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parts[1] - 1]} ${parts[2]}, ${parts[0]}`;
}

const state = {
  spread: 0,
  isTurning: false,
  archive: [],
  pocketEra: 'all',
  pocketFinish: 'paper-rag',
  drawnItem: null,
  pinned: [],
  loupeOpen: false,
};

const dom = {
  stage: $('bookStage'),
  hardcover: $('hardcover'),
  openBook: $('openBook'),
  pageLeft: $('pageLeft'),
  pageRight: $('pageRight'),
  flipLeaf: $('flipLeaf'),
  flipFront: $('flipFront'),
  flipBack: $('flipBack'),
  stackLeft: $('stackLeft'),
  stackRight: $('stackRight'),
  tabs: $('chapterTabs'),
  prevBtn: $('prevBtn'),
  nextBtn: $('nextBtn'),
  spreadCounter: $('spreadCounter'),
  whisperHint: $('whisperHint'),
  soundBtn: $('soundToggleBtn'),
  soundLabel: $('soundLabel'),
  brandHomeBtn: $('brandHomeBtn'),
  // Loupe
  loupe: $('loupe'),
  loupeCloseBtn: $('loupeCloseBtn'),
  loupePeel: $('loupePeel'),
  loupeArtImg: $('loupeArtImg'),
  loupeOrigImg: $('loupeOrigImg'),
  loupeGrain: $('loupeGrain'),
  loupeTagLeft: $('loupeTagLeft'),
  loupeTagRight: $('loupeTagRight'),
  loupeSlider: $('loupeSlider'),
  loupeEyebrow: $('loupeEyebrow'),
  loupeTitle: $('loupeTitle'),
  loupeMedium: $('loupeMedium'),
  loupePaper: $('loupePaper'),
  loupeDate: $('loupeDate'),
  loupeNote: $('loupeNote'),
  loupeToggleBtn: $('loupeToggleBtn'),
};

function buildChapterTabs() {
  dom.tabs.innerHTML = CHAPTERS.slice(1).map((ch) => `
    <button type="button" class="chapter-tab" data-tab-index="${ch.index}" title="${ch.title}">
      ${ch.tab}
    </button>
  `).join('');
}

function updateChrome() {
  const ch = CHAPTERS[state.spread] || CHAPTERS[0];
  if (state.spread === 0) {
    dom.spreadCounter.textContent = 'COVER';
    dom.whisperHint.textContent = 'Click cover or press → · Drag any curled photo corner to peel';
    dom.prevBtn.disabled = true;
    dom.nextBtn.disabled = false;
  } else {
    dom.spreadCounter.textContent = `0${state.spread} / 0${CHAPTERS.length - 1}`;
    dom.whisperHint.textContent = `${ch.title} · Drag any curled corner to peel back & reveal real Maggie`;
    dom.prevBtn.disabled = false;
    dom.nextBtn.disabled = state.spread >= CHAPTERS.length - 1;
  }

  const leftThickness = Math.max(3, Math.round(3 + state.spread * 1.1));
  const rightThickness = Math.max(3, Math.round(3 + (CHAPTERS.length - 1 - state.spread) * 1.1));
  dom.stackLeft.style.width = `${leftThickness}px`;
  dom.stackRight.style.width = `${rightThickness}px`;

  dom.tabs.querySelectorAll('.chapter-tab').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.tabIndex) === state.spread);
  });
}

function renderCurrentSpread() {
  if (state.spread === 0) return;
  const { leftHtml, rightHtml } = buildSpreadContent(state.spread, state);
  dom.pageLeft.innerHTML = leftHtml;
  dom.pageRight.innerHTML = rightHtml;
  requestAnimationFrame(() => initPeelables(dom.openBook));
}

function goToSpread(target, { instant = false } = {}) {
  const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, target));
  if (clamped === state.spread || state.isTurning) return;

  if (clamped === 0) {
    paperAudio.playPageTurn();
    state.spread = 0;
    dom.stage.classList.add('is-closed');
    dom.stage.classList.remove('is-opening');
    dom.openBook.setAttribute('aria-hidden', 'true');
    updateChrome();
    return;
  }

  if (state.spread === 0) {
    paperAudio.playPageTurn();
    state.spread = clamped;
    if (instant) {
      dom.stage.classList.remove('is-closed', 'is-opening');
      dom.openBook.setAttribute('aria-hidden', 'false');
      renderCurrentSpread();
      updateChrome();
      return;
    }
    state.isTurning = true;
    dom.stage.classList.add('is-opening');
    setTimeout(() => {
      dom.stage.classList.remove('is-closed', 'is-opening');
      dom.openBook.setAttribute('aria-hidden', 'false');
      renderCurrentSpread();
      updateChrome();
      state.isTurning = false;
    }, 320);
    return;
  }

  const goingForward = clamped > state.spread;
  const isCompactMobile = window.matchMedia('(max-width: 860px)').matches;

  if (instant || isCompactMobile) {
    paperAudio.playPageTurn();
    state.spread = clamped;
    renderCurrentSpread();
    updateChrome();
    if (isCompactMobile) window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  state.isTurning = true;
  paperAudio.playPageTurn();

  const nextContent = buildSpreadContent(clamped, state);
  const oldLeftHtml = dom.pageLeft.innerHTML;
  const oldRightHtml = dom.pageRight.innerHTML;

  if (goingForward) {
    dom.flipFront.innerHTML = oldRightHtml;
    dom.flipBack.innerHTML = nextContent.leftHtml;
    dom.pageRight.innerHTML = nextContent.rightHtml;
    initPeelables(dom.flipLeaf);
    initPeelables(dom.pageRight);
    dom.flipLeaf.classList.remove('is-flipping-prev', 'is-flipping-next');
    void dom.flipLeaf.offsetWidth;
    dom.flipLeaf.classList.add('is-flipping-next');
  } else {
    dom.flipFront.innerHTML = oldLeftHtml;
    dom.flipBack.innerHTML = nextContent.rightHtml;
    dom.pageLeft.innerHTML = nextContent.leftHtml;
    initPeelables(dom.flipLeaf);
    initPeelables(dom.pageLeft);
    dom.flipLeaf.classList.remove('is-flipping-prev', 'is-flipping-next');
    void dom.flipLeaf.offsetWidth;
    dom.flipLeaf.classList.add('is-flipping-prev');
  }

  state.spread = clamped;
  updateChrome();

  setTimeout(() => {
    dom.pageLeft.innerHTML = nextContent.leftHtml;
    dom.pageRight.innerHTML = nextContent.rightHtml;
    initPeelables(dom.openBook);
    dom.flipLeaf.classList.remove('is-flipping-next', 'is-flipping-prev');
    dom.flipFront.innerHTML = '';
    dom.flipBack.innerHTML = '';
    state.isTurning = false;
  }, 600);
}

// ==================== BACK-POCKET ARCHIVE (944 REAL MAGGIE PHOTOS · 2024–2026) ====================
function getFilteredArchive() {
  if (!state.archive.length) return [];
  if (state.pocketEra === 'all') return state.archive;
  if (state.pocketEra === 'early') return state.archive.filter((p) => p.d >= '2024-01-01' && p.d <= '2024-02-29');
  return state.archive.filter((p) => p.y === state.pocketEra);
}

function drawFromPocket({ silent = false } = {}) {
  const pool = getFilteredArchive();
  if (!pool.length) return;
  let pick = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && state.drawnItem && pick.id === state.drawnItem.id) {
    pick = pool[(pool.indexOf(pick) + 1) % pool.length];
  }
  state.drawnItem = { ...pick, dateLabel: fmtDate(pick.d) };
  if (!silent) paperAudio.playCardSlide();
  if (state.spread === 8) renderCurrentSpread();
}

function savePinned() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.pinned));
  } catch (_) {}
}

function initPinnedDefaults() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        state.pinned = parsed.filter((x) => (x.d || '') >= '2024').slice(0, 4);
        if (state.pinned.length) return;
      }
    }
  } catch (_) {}

  const starterSpecs = [
    { id: 941, finish: 'paper-rag' },
    { id: 879, finish: 'paper-sepia' },
    { id: 577, finish: 'paper-cyano' },
  ];
  state.pinned = starterSpecs
    .map(({ id, finish }) => {
      const found = state.archive.find((p) => p.id === id);
      if (!found) return null;
      return {
        ...found,
        dateLabel: fmtDate(found.d),
        finish,
        finishLabel: FINISH_LABELS[finish] || 'Cotton Rag',
      };
    })
    .filter(Boolean);
}

function pinCurrentDrawn() {
  if (!state.drawnItem) return;
  const entry = {
    ...state.drawnItem,
    finish: state.pocketFinish,
    finishLabel: FINISH_LABELS[state.pocketFinish] || 'Cotton Rag',
  };
  const existingIdx = state.pinned.findIndex((x) => x.id === entry.id);
  if (existingIdx >= 0) {
    state.pinned[existingIdx] = entry;
  } else {
    state.pinned.unshift(entry);
    if (state.pinned.length > 4) state.pinned.pop();
  }
  savePinned();
  paperAudio.playCardSlide();
  if (state.spread === 8) renderCurrentSpread();
}

function unpinAt(idx) {
  state.pinned.splice(idx, 1);
  savePinned();
  paperAudio.playCardSlide();
  if (state.spread === 8) renderCurrentSpread();
}

// ==================== MINIMALIST SPECIMEN LOUPE WITH REAL PEEL ====================
function syncLoupeSlider(amt) {
  const pct = Math.round(amt * 100);
  dom.loupeSlider.value = String(pct);
  dom.loupeToggleBtn.textContent = amt >= 0.5 ? 'Lay Paper Back Flat' : 'Peel Back Fully';
}

function setLoupePeel(amt) {
  applyPeelVisual(dom.loupePeel, amt);
  syncLoupeSlider(amt);
}

function openLoupe(spec) {
  dom.loupeEyebrow.textContent = spec.eyebrow;
  dom.loupeTitle.textContent = spec.title;
  dom.loupeMedium.textContent = spec.medium;
  dom.loupePaper.textContent = spec.paper;
  dom.loupeDate.textContent = spec.date;
  dom.loupeNote.textContent = spec.note;
  dom.loupeTagLeft.textContent = spec.leftTag || 'Paper Art';
  dom.loupeTagRight.textContent = spec.rightTag || 'Real Maggie';

  dom.loupeArtImg.className = `peel-art loupe-img ${spec.artFilterClass || ''}`;
  dom.loupeArtImg.src = spec.artSrc;
  dom.loupeArtImg.alt = spec.title;
  dom.loupeGrain.hidden = !spec.artFilterClass;

  dom.loupeOrigImg.src = spec.origSrc;
  dom.loupeOrigImg.alt = spec.title;

  state.loupeOpen = true;
  dom.loupe.hidden = false;
  requestAnimationFrame(() => setLoupePeel(0.11));
  paperAudio.playCardSlide();
}

function closeLoupe() {
  state.loupeOpen = false;
  dom.loupe.hidden = true;
}

function inspectElement(el) {
  const type = el.dataset.inspectType;
  if (type === 'art') {
    const art = ARTWORKS[el.dataset.inspectId];
    if (!art) return;
    openLoupe({
      eyebrow: 'FINE-ART PAPER PLATE',
      title: art.title,
      medium: art.medium,
      paper: art.paperSpec,
      date: art.date,
      note: art.note,
      artSrc: art.artSrc,
      origSrc: art.origSrc,
      leftTag: art.mediumShort,
      rightTag: 'Real Maggie',
    });
  } else if (type === 'photo') {
    const p = MILESTONE_PHOTOS[el.dataset.inspectId];
    if (!p) return;
    openLoupe({
      eyebrow: 'ARCHIVAL PRINT',
      title: p.title,
      medium: p.paperLabel,
      paper: 'Cotton rag paper finish',
      date: p.date,
      note: p.note,
      artSrc: p.src,
      artFilterClass: p.paperStyle,
      origSrc: p.src,
      leftTag: p.paperLabel,
      rightTag: 'Real Maggie',
    });
  } else if (type === 'archive') {
    const id = Number(el.dataset.archiveId);
    const found = state.archive.find((x) => x.id === id) || state.drawnItem;
    if (!found) return;
    const fin = el.dataset.archiveFinish || state.pocketFinish;
    const finLbl = FINISH_LABELS[fin] || 'Cotton Rag';
    openLoupe({
      eyebrow: `ARCHIVE #${found.id}`,
      title: fmtDate(found.d),
      medium: finLbl,
      paper: 'Pressed from the 944-photo Maggie archive',
      date: fmtDate(found.d),
      note: `Grab the curled corner or drag the slider to peel back the ${finLbl.toLowerCase()} finish and see the real photo underneath.`,
      artSrc: `${found.u}=w1000`,
      artFilterClass: fin,
      origSrc: `${found.u}=w1000`,
      leftTag: finLbl,
      rightTag: 'Real Maggie',
    });
  }
}

// ==================== EVENTS ====================
function bindEvents() {
  bindPeelDelegation(dom.openBook);
  bindPeelDelegation(dom.loupe);

  // Keep loupe range slider synced when user drags the curled corner inside the loupe!
  const observer = new MutationObserver(() => {
    const amt = parseFloat(dom.loupePeel.dataset.peelAmt ?? '0.11');
    if (!Number.isNaN(amt)) syncLoupeSlider(amt);
  });
  observer.observe(dom.loupePeel, { attributes: true, attributeFilter: ['data-peel-amt'] });

  dom.hardcover.addEventListener('click', () => goToSpread(1));
  dom.hardcover.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      goToSpread(1);
    }
  });

  dom.brandHomeBtn.addEventListener('click', () => goToSpread(0));
  dom.prevBtn.addEventListener('click', () => goToSpread(state.spread - 1));
  dom.nextBtn.addEventListener('click', () => goToSpread(state.spread === 0 ? 1 : state.spread + 1));

  dom.tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab-index]');
    if (btn) goToSpread(Number(btn.dataset.tabIndex));
  });

  dom.openBook.addEventListener('click', (e) => {
    const unpinBtn = e.target.closest('[data-unpin-idx]');
    if (unpinBtn) {
      e.stopPropagation();
      unpinAt(Number(unpinBtn.dataset.unpinIdx));
      return;
    }

    const gotoBtn = e.target.closest('[data-goto]');
    if (gotoBtn) {
      goToSpread(Number(gotoBtn.dataset.goto));
      return;
    }

    const eraBtn = e.target.closest('[data-pocket-era]');
    if (eraBtn) {
      state.pocketEra = eraBtn.dataset.pocketEra;
      drawFromPocket();
      return;
    }

    const finBtn = e.target.closest('[data-pocket-finish]');
    if (finBtn) {
      state.pocketFinish = finBtn.dataset.pocketFinish;
      paperAudio.playCardSlide();
      renderCurrentSpread();
      return;
    }

    if (e.target.closest('[data-pocket-draw]')) {
      drawFromPocket();
      return;
    }

    if (e.target.closest('[data-pocket-pin]')) {
      pinCurrentDrawn();
      return;
    }

    // If user just peeled or clicked the curled corner, do NOT open the loupe modal!
    const peelEl = e.target.closest('.peelable');
    if (peelEl) {
      const lastPeel = Number(peelEl.dataset.justPeeledAt || 0);
      if (performance.now() - lastPeel < 280) return;
      if (e.target.closest('.peel-hit')) return;
    }

    const inspectEl = e.target.closest('[data-inspect-type]');
    if (inspectEl) inspectElement(inspectEl);
  });

  dom.soundBtn.addEventListener('click', () => {
    paperAudio.enabled = !paperAudio.enabled;
    dom.soundBtn.setAttribute('aria-pressed', String(paperAudio.enabled));
    dom.soundLabel.textContent = paperAudio.enabled ? 'Sound' : 'Muted';
  });

  dom.loupeCloseBtn.addEventListener('click', closeLoupe);
  dom.loupe.addEventListener('click', (e) => {
    if (e.target === dom.loupe) closeLoupe();
  });

  dom.loupeSlider.addEventListener('input', (e) => {
    setLoupePeel(Number(e.target.value) / 100);
  });

  dom.loupeToggleBtn.addEventListener('click', () => {
    paperAudio.playCardSlide();
    const cur = parseFloat(dom.loupePeel.dataset.peelAmt ?? '0.11');
    animatePeelTo(dom.loupePeel, cur >= 0.5 ? 0.11 : 0.96, 360);
  });

  window.addEventListener('resize', () => {
    if (state.spread > 0) {
      dom.openBook.querySelectorAll('.peelable').forEach((el) => {
        const cur = parseFloat(el.dataset.peelAmt ?? '0.058');
        applyPeelVisual(el, Number.isNaN(cur) ? 0.058 : cur);
      });
    }
    if (state.loupeOpen) {
      const amt = parseFloat(dom.loupePeel.dataset.peelAmt ?? '0.11');
      applyPeelVisual(dom.loupePeel, amt);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (state.loupeOpen) {
      if (e.key === 'Escape') closeLoupe();
      return;
    }
    if (e.key === 'ArrowRight') goToSpread(state.spread + 1);
    else if (e.key === 'ArrowLeft') goToSpread(state.spread - 1);
  });
}

async function init() {
  buildChapterTabs();
  bindEvents();
  updateChrome();

  try {
    const res = await fetch('data/archive.json');
    state.archive = await res.json();
    initPinnedDefaults();
    drawFromPocket({ silent: true });
  } catch (err) {
    console.warn('Archive JSON could not load:', err);
  }

  window.__MAGGIE_SCRAPBOOK__ = {
    state,
    goToSpread,
    openLoupe,
    closeLoupe,
    setLoupePeel,
    applyPeelVisual,
    drawFromPocket,
    pinCurrentDrawn,
  };
}

init();
