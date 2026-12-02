// Maggie — A Paper Archive (2024–2026)
// Interactive physical book engine, 3D paper-flip transitions, specimen loupe split-compare,
// and 944-photo Back-Pocket paper print drawer.

import { ARTWORKS, MILESTONE_PHOTOS, CHAPTERS } from './data.js';
import { buildSpreadContent } from './renderSpreads.js';
import { paperAudio } from './audio.js';

const $ = (id) => document.getElementById(id);

const FINISH_LABELS = {
  'paper-rag': 'Cotton Rag',
  'paper-riso': 'Risograph',
  'paper-cyano': 'Cyanotype',
  'paper-charcoal': 'Charcoal',
  'paper-sepia': 'Pressed Sepia',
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
  spread: 0, // 0 = closed cover, 1..8 = open spreads
  isTurning: false,
  archive: [],
  pocketEra: 'all',
  pocketFinish: 'paper-rag',
  drawnItem: null,
  pinned: [],
  loupeOpen: false,
  loupePct: 0,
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
  cornerPrev: $('cornerPrev'),
  cornerNext: $('cornerNext'),
  chapterName: $('chapterName'),
  chapterHint: $('chapterHint'),
  spreadCounter: $('spreadCounter'),
  soundBtn: $('soundToggleBtn'),
  soundLabel: $('soundLabel'),
  brandHomeBtn: $('brandHomeBtn'),
  // Loupe
  loupe: $('loupe'),
  loupeCloseBtn: $('loupeCloseBtn'),
  loupeCompare: $('loupeCompare'),
  loupeArtImg: $('loupeArtImg'),
  loupeOrigImg: $('loupeOrigImg'),
  loupeOrigClip: $('loupeOrigClip'),
  loupeDivider: $('loupeDivider'),
  loupeTagLeft: $('loupeTagLeft'),
  loupeTagRight: $('loupeTagRight'),
  loupeSlider: $('loupeSlider'),
  loupeEyebrow: $('loupeEyebrow'),
  loupeTitle: $('loupeTitle'),
  loupeMedium: $('loupeMedium'),
  loupePaper: $('loupePaper'),
  loupeDate: $('loupeDate'),
  loupeNote: $('loupeNote'),
  loupeOrigCap: $('loupeOrigCap'),
  loupeToggleBtn: $('loupeToggleBtn'),
};

function buildChapterTabs() {
  dom.tabs.innerHTML = CHAPTERS.slice(1).map((ch) => `
    <button type="button" class="chapter-tab" data-tab-index="${ch.index}" title="${ch.title} — ${ch.subtitle}">
      ${ch.tab}
    </button>
  `).join('');
}

function updateChrome() {
  const ch = CHAPTERS[state.spread] || CHAPTERS[0];
  dom.chapterName.textContent = ch.title;

  if (state.spread === 0) {
    dom.spreadCounter.textContent = 'COVER';
    dom.chapterHint.textContent = 'Click the linen cover or press → to open';
    dom.prevBtn.disabled = true;
    dom.nextBtn.disabled = false;
    dom.nextBtn.textContent = 'Open Book →';
  } else {
    dom.spreadCounter.textContent = `SPREAD 0${state.spread} / 0${CHAPTERS.length - 1}`;
    dom.chapterHint.textContent = `${ch.subtitle} · Tap any plate to inspect & peel`;
    dom.prevBtn.disabled = false;
    dom.prevBtn.textContent = state.spread === 1 ? '← Cover' : '← Previous';
    dom.nextBtn.disabled = state.spread >= CHAPTERS.length - 1;
    dom.nextBtn.textContent = state.spread >= CHAPTERS.length - 1 ? 'End of Archive' : 'Next Page →';
  }

  // Dynamic outer paper-edge stack thickness reflects where you are in the physical book
  const leftThickness = Math.max(3, Math.round(3 + state.spread * 1.15));
  const rightThickness = Math.max(3, Math.round(3 + (CHAPTERS.length - 1 - state.spread) * 1.15));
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
}

function goToSpread(target, { instant = false } = {}) {
  const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, target));
  if (clamped === state.spread || state.isTurning) return;

  // Closing the book back to the linen hardcover
  if (clamped === 0) {
    paperAudio.playPageTurn();
    state.spread = 0;
    dom.stage.classList.add('is-closed');
    dom.stage.classList.remove('is-opening');
    dom.openBook.setAttribute('aria-hidden', 'true');
    updateChrome();
    return;
  }

  // Opening from closed linen cover
  if (state.spread === 0) {
    paperAudio.playPageTurn();
    state.spread = clamped;
    renderCurrentSpread();
    if (instant) {
      dom.stage.classList.remove('is-closed', 'is-opening');
      dom.openBook.setAttribute('aria-hidden', 'false');
      updateChrome();
      return;
    }
    state.isTurning = true;
    dom.stage.classList.add('is-opening');
    setTimeout(() => {
      dom.stage.classList.remove('is-closed', 'is-opening');
      dom.openBook.setAttribute('aria-hidden', 'false');
      updateChrome();
      state.isTurning = false;
    }, 340);
    return;
  }

  // Turning between two open spreads with a real 3D double-sided paper leaf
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
    // Immediately reveal the incoming right page underneath the turning leaf
    dom.pageRight.innerHTML = nextContent.rightHtml;
    dom.flipLeaf.classList.remove('is-flipping-prev', 'is-flipping-next');
    void dom.flipLeaf.offsetWidth;
    dom.flipLeaf.classList.add('is-flipping-next');
  } else {
    dom.flipFront.innerHTML = oldLeftHtml;
    dom.flipBack.innerHTML = nextContent.rightHtml;
    // Immediately reveal the incoming left page underneath the turning leaf
    dom.pageLeft.innerHTML = nextContent.leftHtml;
    dom.flipLeaf.classList.remove('is-flipping-prev', 'is-flipping-next');
    void dom.flipLeaf.offsetWidth;
    dom.flipLeaf.classList.add('is-flipping-prev');
  }

  state.spread = clamped;
  updateChrome();

  setTimeout(() => {
    dom.pageLeft.innerHTML = nextContent.leftHtml;
    dom.pageRight.innerHTML = nextContent.rightHtml;
    dom.flipLeaf.classList.remove('is-flipping-next', 'is-flipping-prev');
    dom.flipFront.innerHTML = '';
    dom.flipBack.innerHTML = '';
    state.isTurning = false;
  }, 630);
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

  // Pre-curate 3 genuine 2024–2025 Maggie keepsake prints so the back sheet feels warm immediately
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

// ==================== ARCHIVAL SPECIMEN LOUPE & SPLIT-COMPARE SLIDER ====================
function setLoupeSplit(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  state.loupePct = clamped;
  dom.loupeSlider.value = String(Math.round(clamped));
  const leftEdge = 100 - clamped;
  dom.loupeOrigClip.style.clipPath = `inset(0 0 0 ${leftEdge}%)`;
  dom.loupeDivider.style.left = `${leftEdge}%`;
  dom.loupeCompare.classList.toggle('is-comparing', clamped > 2 && clamped < 98);
  dom.loupeToggleBtn.textContent = clamped >= 50 ? 'Return to Paper Edition' : 'Peel to Original Photo';
}

function openLoupe(spec) {
  dom.loupeEyebrow.textContent = spec.eyebrow;
  dom.loupeTitle.textContent = spec.title;
  dom.loupeMedium.textContent = spec.medium;
  dom.loupePaper.textContent = spec.paper;
  dom.loupeDate.textContent = spec.date;
  dom.loupeNote.textContent = spec.note;
  dom.loupeOrigCap.textContent = spec.origCaption || '';
  dom.loupeTagLeft.textContent = spec.leftTag || 'Paper Art';
  dom.loupeTagRight.textContent = spec.rightTag || 'Original Photo';

  dom.loupeArtImg.className = `loupe-img loupe-img--base ${spec.artFilterClass || ''}`;
  dom.loupeArtImg.src = spec.artSrc;
  dom.loupeArtImg.alt = spec.title;

  dom.loupeOrigImg.src = spec.origSrc;
  dom.loupeOrigImg.alt = spec.origCaption || spec.title;

  setLoupeSplit(0);
  state.loupeOpen = true;
  dom.loupe.hidden = false;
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
      origCaption: art.origCaption,
      artSrc: art.artSrc,
      origSrc: art.origSrc,
      leftTag: art.mediumShort,
      rightTag: 'Original Maggie',
    });
  } else if (type === 'photo') {
    const p = MILESTONE_PHOTOS[el.dataset.inspectId];
    if (!p) return;
    openLoupe({
      eyebrow: 'ARCHIVAL MILESTONE PRINT',
      title: p.title,
      medium: p.paperLabel,
      paper: 'Handmade deckle-edge cotton rag print',
      date: p.date,
      note: p.note,
      origCaption: `Untouched Maggie photograph · ${p.date}`,
      artSrc: p.src,
      artFilterClass: p.paperStyle,
      origSrc: p.src,
      leftTag: p.paperLabel,
      rightTag: 'Raw Original',
    });
  } else if (type === 'archive') {
    const id = Number(el.dataset.archiveId);
    const found = state.archive.find((x) => x.id === id) || state.drawnItem;
    if (!found) return;
    const fin = el.dataset.archiveFinish || state.pocketFinish;
    const finLbl = FINISH_LABELS[fin] || 'Cotton Rag';
    openLoupe({
      eyebrow: `BACK-POCKET ARCHIVE · #${found.id}`,
      title: `Maggie · ${fmtDate(found.d)}`,
      medium: `${finLbl} Paper Process`,
      paper: 'Pressed from the 944-photo Maggie archive',
      date: fmtDate(found.d),
      note: `A real Maggie moment from ${fmtDate(found.d)}, freshly re-pressed into ${finLbl.toLowerCase()} paper tone. Slide across to peel back to the original full-color frame.`,
      origCaption: `Archive Frame #${found.id} · ${fmtDate(found.d)}`,
      artSrc: `${found.u}=w1000`,
      artFilterClass: fin,
      origSrc: `${found.u}=w1000`,
      leftTag: finLbl,
      rightTag: 'Raw Original',
    });
  }
}

// ==================== EVENT WIRING ====================
function bindEvents() {
  // Cover open
  dom.hardcover.addEventListener('click', () => goToSpread(1));
  dom.hardcover.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      goToSpread(1);
    }
  });

  // Top & bottom nav
  dom.brandHomeBtn.addEventListener('click', () => goToSpread(0));
  dom.prevBtn.addEventListener('click', () => goToSpread(state.spread - 1));
  dom.nextBtn.addEventListener('click', () => goToSpread(state.spread === 0 ? 1 : state.spread + 1));
  dom.cornerPrev.addEventListener('click', () => goToSpread(state.spread - 1));
  dom.cornerNext.addEventListener('click', () => goToSpread(state.spread + 1));

  // Staggered chapter tabs
  dom.tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab-index]');
    if (!btn) return;
    goToSpread(Number(btn.dataset.tabIndex));
  });

  // Delegated interactions inside book pages (TOC jump, inline peel, inspect loupe, pocket drawer)
  dom.openBook.addEventListener('click', (e) => {
    const peelBtn = e.target.closest('[data-peel-toggle]');
    if (peelBtn) {
      e.stopPropagation();
      const card = peelBtn.closest('.art-plate, .photo-print, .medium-card, .drawn-print, .pinned-card');
      if (card) {
        card.classList.toggle('is-peeled');
        paperAudio.playCardSlide();
      }
      return;
    }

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

    const inspectEl = e.target.closest('[data-inspect-type]');
    if (inspectEl) {
      inspectElement(inspectEl);
    }
  });

  dom.openBook.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const inspectEl = e.target.closest('[data-inspect-type]');
    if (inspectEl) {
      e.preventDefault();
      inspectElement(inspectEl);
    }
  });

  // Sound toggle
  dom.soundBtn.addEventListener('click', () => {
    paperAudio.enabled = !paperAudio.enabled;
    dom.soundBtn.setAttribute('aria-pressed', String(paperAudio.enabled));
    dom.soundLabel.textContent = paperAudio.enabled ? 'Paper Sound: On' : 'Paper Sound: Off';
  });

  // Specimen Loupe interactions
  dom.loupeCloseBtn.addEventListener('click', closeLoupe);
  dom.loupe.addEventListener('click', (e) => {
    if (e.target === dom.loupe) closeLoupe();
  });
  dom.loupeSlider.addEventListener('input', (e) => {
    setLoupeSplit(Number(e.target.value));
  });
  dom.loupeToggleBtn.addEventListener('click', () => {
    paperAudio.playCardSlide();
    setLoupeSplit(state.loupePct >= 50 ? 0 : 100);
  });

  // Direct pointer drag across the specimen sheet to peel back & forth!
  let draggingLoupe = false;
  const updateFromPointer = (clientX) => {
    const rect = dom.loupeCompare.getBoundingClientRect();
    const rel = (clientX - rect.left) / Math.max(1, rect.width);
    const pct = (1 - Math.max(0, Math.min(1, rel))) * 100;
    setLoupeSplit(pct);
  };
  dom.loupeCompare.addEventListener('pointerdown', (e) => {
    draggingLoupe = true;
    dom.loupeCompare.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX);
  });
  dom.loupeCompare.addEventListener('pointermove', (e) => {
    if (draggingLoupe) updateFromPointer(e.clientX);
  });
  dom.loupeCompare.addEventListener('pointerup', () => { draggingLoupe = false; });
  dom.loupeCompare.addEventListener('pointercancel', () => { draggingLoupe = false; });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (state.loupeOpen) {
      if (e.key === 'Escape') closeLoupe();
      return;
    }
    if (e.key === 'ArrowRight') goToSpread(state.spread + 1);
    else if (e.key === 'ArrowLeft') goToSpread(state.spread - 1);
  });

  // Gentle touch swipe left/right on mobile
  let touchStartX = null;
  dom.stage.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
  }, { passive: true });
  dom.stage.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 54) {
      if (dx < 0) goToSpread(state.spread + 1);
      else goToSpread(state.spread - 1);
    }
  }, { passive: true });
}

async function init() {
  buildChapterTabs();
  bindEvents();
  updateChrome();

  // Load 950-photo archive for the Back-Pocket Keepsake Drawer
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
    setLoupeSplit,
    drawFromPocket,
    pinCurrentDrawn,
  };
}

init();
