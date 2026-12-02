// Artisanal page composer for Maggie — A Paper Archive (2016–2026)
// Builds each left/right spread with minimalist Warm Washi & Cotton Linen typography,
// deckle-edge paper mounts, washi tape strips, translucent vellum slips, and peel-to-original hooks.

import { ARTWORKS, EIGHT_MEDIUMS, MILESTONE_PHOTOS, CHAPTERS } from './data.js';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderArtPlate(art, { size = 'hero', tape = 'top', tilt = 0, showVellum = '' } = {}) {
  const tapeHtml = tape === 'top'
    ? `<span class="washi-tape tape-top" aria-hidden="true"></span>`
    : tape === 'corners'
      ? `<span class="washi-tape tape-tl" aria-hidden="true"></span><span class="washi-tape tape-tr" aria-hidden="true"></span>`
      : '';
  const vellumHtml = showVellum
    ? `<div class="vellum-slip">${esc(showVellum)}</div>`
    : '';

  return `
    <figure class="art-plate art-plate--${size}" style="--tilt:${tilt}deg"
            data-inspect-type="art" data-inspect-id="${esc(art.id)}" tabindex="0" role="button"
            aria-label="Inspect ${esc(art.title)} (${esc(art.medium)})">
      ${tapeHtml}
      <div class="paper-mount deckle-frame">
        <div class="plate-media">
          <img class="img-primary" src="${esc(art.artSrc)}" alt="${esc(art.title)} in ${esc(art.medium)}" />
          <img class="img-peel" src="${esc(art.origSrc)}" alt="${esc(art.origCaption)}" />
          <button type="button" class="peel-corner" data-peel-toggle title="Peel corner to reveal original photo" aria-label="Peel to compare original Maggie photo">
            <span class="peel-fold"></span>
            <span class="peel-tag">peel</span>
          </button>
        </div>
      </div>
      ${vellumHtml}
      <figcaption class="plate-caption">
        <div class="plate-caption-top">
          <span class="plate-title">${esc(art.title)}</span>
          <span class="plate-medium">${esc(art.mediumShort)}</span>
        </div>
        <span class="plate-spec">${esc(art.paperSpec)}</span>
      </figcaption>
    </figure>
  `;
}

function renderPhotoPrint(photo, { variant = 'card', tape = 'top', tilt = 0 } = {}) {
  const tapeHtml = tape === 'top'
    ? `<span class="washi-tape tape-top tape-sage" aria-hidden="true"></span>`
    : tape === 'left'
      ? `<span class="washi-tape tape-tl tape-biscuit" aria-hidden="true"></span>`
      : '';

  return `
    <figure class="photo-print photo-print--${variant}" style="--tilt:${tilt}deg"
            data-inspect-type="photo" data-inspect-id="${esc(photo.id)}" tabindex="0" role="button"
            aria-label="Inspect ${esc(photo.title)} (${esc(photo.date)})">
      ${tapeHtml}
      <div class="paper-mount rag-sheet">
        <div class="print-media">
          <img class="img-primary ${esc(photo.paperStyle)}" src="${esc(photo.src)}" alt="${esc(photo.title)}" />
          <div class="paper-grain-overlay" aria-hidden="true"></div>
          <button type="button" class="peel-corner" data-peel-toggle title="Peel paper finish to view raw photo" aria-label="Peel paper filter">
            <span class="peel-fold"></span>
            <span class="peel-tag">raw</span>
          </button>
        </div>
      </div>
      <figcaption class="print-caption">
        <span class="print-date">${esc(photo.date)}</span>
        <span class="print-title">${esc(photo.title)}</span>
      </figcaption>
    </figure>
  `;
}

function pageFolio(num, label, side) {
  return `
    <footer class="page-folio page-folio--${side}">
      ${side === 'left'
        ? `<span class="folio-num">${num}</span><span class="folio-label">${esc(label)}</span>`
        : `<span class="folio-label">${esc(label)}</span><span class="folio-num">${num}</span>`}
    </footer>
  `;
}

// Returns { leftHtml, rightHtml } for spreads 1..8 (Spread 0 is the closed linen cover)
export function buildSpreadContent(spreadIndex, state = {}) {
  switch (spreadIndex) {
    // ==================== SPREAD 1: COLOPHON & TABLE OF CONTENTS ====================
    case 1:
      return {
        leftHtml: `
          <div class="page-inner page-colophon">
            <div class="eyebrow">PRIVATE EDITION · 2016–2026</div>
            <h2 class="spread-h2">Maggie</h2>
            <p class="spread-sub">A Minimalist Paper Archive</p>
            <div class="hairline"></div>
            <div class="colophon-art">
              ${renderArtPlate(ARTWORKS.origami, { size: 'compact', tape: 'corners', tilt: -0.6 })}
            </div>
            <p class="pencil-note colophon-dedication">
              “Ten years of sunbeam squints, airplane ears, quiet car rides, and soft blanket naps — pressed gently into cotton rag, ink, thread, and paper.”
            </p>
            <div class="colophon-stamp">
              <span>ARCHIVE NO. 01</span>
              <span>950 REAL PHOTOS</span>
              <span>10 ART PLATES</span>
            </div>
            ${pageFolio('01', 'Frontispiece', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner page-toc">
            <div class="eyebrow">CONTENTS</div>
            <h2 class="chapter-heading">Chapters &amp; Studies</h2>
            <p class="chapter-intro">Click any chapter to turn directly there, or peel the corner of any plate to peek beneath the paper into the original photograph.</p>
            <ol class="toc-list">
              ${CHAPTERS.slice(2).map((ch) => `
                <li>
                  <button type="button" class="toc-row" data-goto="${ch.index}">
                    <span class="toc-roman">${ch.roman}</span>
                    <span class="toc-main">
                      <strong>${esc(ch.title)}</strong>
                      <small>${esc(ch.subtitle)}</small>
                    </span>
                    <span class="toc-dots" aria-hidden="true"></span>
                    <span class="toc-pg">p. ${String(ch.index * 2 - 1).padStart(2, '0')}</span>
                  </button>
                </li>
              `).join('')}
            </ol>
            <div class="vellum-tip">
              <span class="vellum-tip-label">STUDIO NOTE</span>
              Every photograph in this book has been re-pressed onto warm rag paper. Tap any <em>peel</em> corner — or click a plate for the full loupe — to compare the paper art with the untouched original.
            </div>
            ${pageFolio('02', 'Contents', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 2: CHAPTER I · THE RARE EARLY PRINTS (2016–2020) ====================
    case 2:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="chapter-head">
              <span class="chapter-num">CHAPTER I · 2016–2020</span>
              <h2 class="chapter-heading">The Rare Early Prints</h2>
              <p class="chapter-intro">Six treasured early frames survive from Maggie’s first chapters — from her oldest 2016 cushion nap to claiming a beach lounger facing the tide.</p>
            </header>
            <div class="hero-plate-wrap">
              ${renderArtPlate(ARTWORKS.gouache, {
                size: 'hero',
                tape: 'top',
                tilt: -0.7,
                showVellum: 'Oct 14, 2018 · ears perked straight toward the ocean breeze',
              })}
            </div>
            ${pageFolio('03', 'Chapter I · Early Years', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <div class="eyebrow">ARCHIVAL THROWBACK PLATES</div>
            <div class="photo-trio-grid">
              <div class="trio-wide">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p949, { variant: 'wide', tape: 'top', tilt: 0.6 })}
              </div>
              <div class="trio-pair">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p945, { variant: 'small', tape: 'left', tilt: -1.0 })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p944, { variant: 'small', tape: 'top', tilt: 0.9 })}
              </div>
            </div>
            <p class="pencil-note margin-foot">
              May 2016’s cushion snooze is the earliest frame in the archive — followed by her 2018 guinea pig hello &amp; winter hedge patrol.
            </p>
            ${pageFolio('04', '2016 · 2018 · 2020', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 3: CHAPTER II · THROUGH THE YEARS (2024 → 2025 → 2026) ====================
    case 3:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="chapter-head">
              <span class="chapter-num">CHAPTER II · TIMELINE</span>
              <h2 class="chapter-heading">Through the Years</h2>
              <p class="chapter-intro">Across 950 captured days, her golden-biscuit coat, bright white chest, and curious backward glance never lost an ounce of charm.</p>
            </header>
            <div class="hero-plate-wrap">
              ${renderArtPlate(ARTWORKS.cutpaper, {
                size: 'hero',
                tape: 'corners',
                tilt: 0.5,
                showVellum: 'Layered Kozo washi & warm biscuit kraft collage',
              })}
            </div>
            <div class="year-ruler" aria-label="Maggie archive years">
              <span>2016</span><i></i><span>2018</span><i></i><span>2020</span><i></i><strong>2024</strong><i></i><strong>2025</strong><i></i><strong>2026</strong>
            </div>
            ${pageFolio('05', 'Chapter II · Timeline', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <div class="eyebrow">MILESTONES · 2024 → 2026</div>
            <div class="years-mosaic">
              <div class="year-row">
                <span class="year-stamp">2024</span>
                <div class="year-pair">
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p927, { variant: 'mini', tape: 'top', tilt: -0.8 })}
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p879, { variant: 'mini', tape: 'left', tilt: 0.7 })}
                </div>
              </div>
              <div class="year-row">
                <span class="year-stamp">2025</span>
                <div class="year-pair">
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p400, { variant: 'mini', tape: 'left', tilt: 0.8 })}
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p353, { variant: 'mini', tape: 'top', tilt: -0.7 })}
                </div>
              </div>
              <div class="year-row">
                <span class="year-stamp">2026</span>
                <div class="year-pair">
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p232, { variant: 'mini', tape: 'top', tilt: -0.6 })}
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p58, { variant: 'mini', tape: 'left', tilt: 0.9 })}
                </div>
              </div>
            </div>
            ${pageFolio('06', '2024 · 2025 · 2026', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 4: CHAPTER III · SIGNATURE MAGGIE (QUIRKS & POSES) ====================
    case 4:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="chapter-head">
              <span class="chapter-num">CHAPTER III · FIELD STUDY</span>
              <h2 class="chapter-heading">Signature Maggie</h2>
              <p class="chapter-intro">Her unmistakable vocabulary of poses: the rainbow sunbeam squint, horizontal airplane ears, stiff-paw couch flop, and regal sphinx.</p>
            </header>
            <div class="hero-plate-wrap hero-plate-wrap--tall">
              ${renderArtPlate(ARTWORKS.watercolor, {
                size: 'tall',
                tape: 'top',
                tilt: -0.5,
                showVellum: 'Notes: horizontal airplane ears · russet tear streaks · tail mid-wag',
              })}
            </div>
            ${pageFolio('07', 'Chapter III · Quirks', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <div class="eyebrow">NAP ARCHITECTURE &amp; SUNBEAMS</div>
            <div class="split-vertical">
              ${renderArtPlate(ARTWORKS.embroidery, { size: 'mid', tape: 'corners', tilt: 0.6 })}
              <div class="trio-pair">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p458, { variant: 'small', tape: 'top', tilt: -0.8 })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p890, { variant: 'small', tape: 'left', tilt: 0.9 })}
              </div>
            </div>
            ${pageFolio('08', 'Squint · Flop · Sphinx', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 5: CHAPTER IV · BIG OUTINGS & ADVENTURES ====================
    case 5:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="chapter-head">
              <span class="chapter-num">CHAPTER IV · EXPEDITIONS</span>
              <h2 class="chapter-heading">Big Outings</h2>
              <p class="chapter-intro">Car-window breezes, lakeside docks, woodland hollow trees, and calm diplomatic standoffs with neighborhood ducks.</p>
            </header>
            <div class="hero-plate-wrap">
              ${renderArtPlate(ARTWORKS.cyanotype, {
                size: 'hero',
                tape: 'top',
                tilt: -0.6,
              })}
            </div>
            <div class="ticket-stub">
              <span class="ticket-left">WINDOW SEAT · JAN 14, 2025</span>
              <span class="ticket-right">EARS IN THE BREEZE</span>
            </div>
            ${pageFolio('09', 'Chapter IV · Outings', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <div class="eyebrow">FIELD DISPATCHES</div>
            <div class="outings-layout">
              <div class="outings-riso">
                ${renderArtPlate(ARTWORKS.risograph, { size: 'side', tape: 'corners', tilt: 0.6 })}
              </div>
              <div class="outings-stack">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p630, { variant: 'strip', tape: 'left', tilt: -0.7 })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p857, { variant: 'strip', tape: 'top', tilt: 0.8 })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p546, { variant: 'strip', tape: 'left', tilt: -0.5 })}
              </div>
            </div>
            ${pageFolio('10', 'Road Trips & Trails', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 6: CHAPTER V · COZY SEASONS & TREATS ====================
    case 6:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="chapter-head">
              <span class="chapter-num">CHAPTER V · INDOOR SEASONS</span>
              <h2 class="chapter-heading">Cozy Seasons &amp; Treats</h2>
              <p class="chapter-intro">Fresh autumn bandanas, blanket nests tucked nose-deep beside plushies, tight winter croissant curls, and prized chew sticks.</p>
            </header>
            <div class="hero-plate-wrap hero-plate-wrap--tall">
              ${renderArtPlate(ARTWORKS.linocut, {
                size: 'tall',
                tape: 'corners',
                tilt: 0.5,
                showVellum: 'Two-block hand-carved terracotta paisley bandana study',
              })}
            </div>
            ${pageFolio('11', 'Chapter V · Cozy Seasons', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <div class="eyebrow">BLANKETS, BOWS &amp; SNACKS</div>
            <div class="cozy-grid">
              ${renderPhotoPrint(MILESTONE_PHOTOS.p433, { variant: 'quad', tape: 'top', tilt: -0.9 })}
              ${renderPhotoPrint(MILESTONE_PHOTOS.p50, { variant: 'quad', tape: 'left', tilt: 0.8 })}
              ${renderPhotoPrint(MILESTONE_PHOTOS.p596, { variant: 'quad', tape: 'left', tilt: 0.7 })}
              ${renderPhotoPrint(MILESTONE_PHOTOS.p848, { variant: 'quad', tape: 'top', tilt: -0.7 })}
            </div>
            <p class="pencil-note margin-foot">
              Certified blanket architect — always burrowed one layer deeper than expected.
            </p>
            ${pageFolio('12', 'Bandanas & Blankies', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 7: CHAPTER VI · MAGGIE IN 8 ART MEDIUMS (GALLERY EXHIBITION) ====================
    case 7: {
      const renderGalleryItem = (item) => `
        <figure class="medium-card" data-inspect-type="art" data-inspect-id="${esc(item.id)}" tabindex="0" role="button"
                aria-label="Inspect Plate ${item.num}: ${esc(item.medium)}">
          <div class="medium-frame">
            <img class="img-primary" src="${esc(item.artSrc)}" alt="${esc(item.title)} — ${esc(item.medium)}" />
            <img class="img-peel" src="${esc(item.origSrc)}" alt="${esc(item.origCaption)}" />
            <button type="button" class="peel-corner peel-corner--sm" data-peel-toggle title="Peel to compare original Maggie photo" aria-label="Peel to compare original">
              <span class="peel-fold"></span>
              <span class="peel-tag">peel</span>
            </button>
          </div>
          <figcaption class="medium-meta">
            <span class="medium-num">${item.num}</span>
            <span class="medium-name">${esc(item.mediumShort)}</span>
          </figcaption>
        </figure>
      `;

      return {
        leftHtml: `
          <div class="page-inner page-gallery">
            <header class="chapter-head chapter-head--tight">
              <span class="chapter-num">CHAPTER VI · EXHIBITION</span>
              <h2 class="chapter-heading">Maggie in 8 Mediums</h2>
              <p class="chapter-intro">Plates 01–04 · Tap any study for the split-compare loupe, or peel a corner to reveal the source photo.</p>
            </header>
            <div class="mediums-grid">
              ${EIGHT_MEDIUMS.slice(0, 4).map(renderGalleryItem).join('')}
            </div>
            ${pageFolio('13', 'Plates 01–04', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner page-gallery">
            <header class="chapter-head chapter-head--tight">
              <span class="chapter-num">PLATES 05–08 · MIXED PAPER</span>
              <h2 class="chapter-heading">Tactile Studies</h2>
              <p class="chapter-intro">Oil pastel, satin-stitched linen, 2-color risograph, and hand-torn Japanese washi collage.</p>
            </header>
            <div class="mediums-grid">
              ${EIGHT_MEDIUMS.slice(4, 8).map(renderGalleryItem).join('')}
            </div>
            ${pageFolio('14', 'Plates 05–08', 'right')}
          </div>
        `,
      };
    }

    // ==================== SPREAD 8: CHAPTER VII · THE BACK-POCKET ARCHIVE (950 PHOTOS IN PAPER) ====================
    case 8: {
      const drawn = state.drawnItem || null;
      const finish = state.pocketFinish || 'paper-rag';
      const era = state.pocketEra || 'all';
      const pinned = state.pinned || [];

      const finishes = [
        ['paper-rag', 'Cotton Rag'],
        ['paper-riso', 'Risograph'],
        ['paper-cyano', 'Cyanotype'],
        ['paper-charcoal', 'Charcoal'],
        ['paper-sepia', 'Sepia'],
      ];
      const eras = [
        ['all', 'All 950'],
        ['early', '2016–20'],
        ['2024', '2024'],
        ['2025', '2025'],
        ['2026', '2026'],
      ];

      const drawnCardHtml = drawn
        ? `
          <div class="drawn-stage">
            <figure class="drawn-print" data-inspect-type="archive" data-archive-id="${drawn.id}" tabindex="0" role="button">
              <span class="washi-tape tape-top" aria-hidden="true"></span>
              <div class="paper-mount rag-sheet">
                <div class="print-media drawn-media">
                  <img class="img-primary ${esc(finish)}" src="${esc(drawn.u)}=w700" alt="Maggie archive photo #${drawn.id} (${esc(drawn.d)})" />
                  <div class="paper-grain-overlay" aria-hidden="true"></div>
                  <button type="button" class="peel-corner" data-peel-toggle title="Peel paper filter to view original photo">
                    <span class="peel-fold"></span>
                    <span class="peel-tag">raw</span>
                  </button>
                </div>
              </div>
              <figcaption class="print-caption">
                <span class="print-date">${esc(drawn.dateLabel)} · #${drawn.id}</span>
                <span class="print-title">${esc(finishes.find((f) => f[0] === finish)?.[1] || 'Cotton Rag')} Paper Print</span>
              </figcaption>
            </figure>
          </div>
        `
        : `<div class="drawn-stage drawn-empty">Opening the archive pocket…</div>`;

      const pinnedHtml = pinned.map((item, idx) => `
        <figure class="pinned-card" style="--tilt:${idx % 2 === 0 ? -0.9 : 0.8}deg"
                data-inspect-type="archive" data-archive-id="${item.id}" data-archive-finish="${esc(item.finish)}" tabindex="0" role="button">
          <span class="washi-tape tape-top ${idx % 2 ? 'tape-sage' : 'tape-biscuit'}" aria-hidden="true"></span>
          <button type="button" class="unpin-btn" data-unpin-idx="${idx}" title="Remove from keepsake page" aria-label="Remove print">×</button>
          <div class="paper-mount rag-sheet">
            <div class="print-media">
              <img class="img-primary ${esc(item.finish)}" src="${esc(item.u)}=w520" alt="Pinned Maggie photo #${item.id}" />
              <div class="paper-grain-overlay" aria-hidden="true"></div>
              <button type="button" class="peel-corner peel-corner--sm" data-peel-toggle title="Peel to raw photo">
                <span class="peel-fold"></span>
                <span class="peel-tag">raw</span>
              </button>
            </div>
          </div>
          <figcaption class="print-caption">
            <span class="print-date">${esc(item.dateLabel)}</span>
            <span class="print-title">#${item.id} · ${esc(item.finishLabel)}</span>
          </figcaption>
        </figure>
      `).join('');

      return {
        leftHtml: `
          <div class="page-inner page-pocket">
            <header class="chapter-head chapter-head--tight">
              <span class="chapter-num">CHAPTER VII · 950 REAL PHOTOS</span>
              <h2 class="chapter-heading">The Back Pocket</h2>
              <p class="chapter-intro">Draw any real Maggie photo from the full 2016–2026 archive, freshly pressed into your choice of paper finish.</p>
            </header>

            <div class="pocket-controls">
              <div class="chip-row" role="group" aria-label="Filter archive era">
                ${eras.map(([k, lbl]) => `<button type="button" class="paper-chip ${era === k ? 'is-active' : ''}" data-pocket-era="${k}">${lbl}</button>`).join('')}
              </div>
              <div class="chip-row" role="group" aria-label="Paper print finish">
                ${finishes.map(([k, lbl]) => `<button type="button" class="paper-chip ${finish === k ? 'is-active' : ''}" data-pocket-finish="${k}">${lbl}</button>`).join('')}
              </div>
            </div>

            ${drawnCardHtml}

            <div class="pocket-envelope">
              <div class="pocket-stitch" aria-hidden="true"></div>
              <div class="pocket-actions">
                <button type="button" class="btn-paper btn-paper--primary" data-pocket-draw>Draw Fresh Print</button>
                <button type="button" class="btn-paper" data-pocket-pin>Pin to Page →</button>
              </div>
            </div>
            ${pageFolio('15', 'Archive Pocket', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner page-keepsake">
            <header class="chapter-head chapter-head--tight">
              <span class="chapter-num">PERSONAL KEEPSAKE SHEET</span>
              <h2 class="chapter-heading">Your Pinned Prints</h2>
              <p class="chapter-intro">Tape up to 4 favorite paper-pressed Maggie moments onto the back sheet (saved automatically).</p>
            </header>
            <div class="keepsake-grid">
              ${pinnedHtml}
            </div>
            <div class="closing-seal">
              <span class="seal-line"></span>
              <span class="seal-text">FINIS · MAGGIE PAPER ARCHIVE · 2016–2026</span>
              <span class="seal-line"></span>
            </div>
            ${pageFolio('16', 'Keepsake Sheet', 'right')}
          </div>
        `,
      };
    }

    default:
      return { leftHtml: '', rightHtml: '' };
  }
}
