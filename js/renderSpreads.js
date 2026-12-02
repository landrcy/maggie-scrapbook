// Ultra-minimalist gallery page composer for Maggie — A Paper Archive (2024–2026)
// Generous archival cream whitespace, zero overlapping stickers or clipped text,
// and true interactive drag-to-peel corners on every artwork and paper-styled photo.

import { ARTWORKS, EIGHT_MEDIUMS, MILESTONE_PHOTOS, CHAPTERS } from './data.js';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderArtPlate(art, { variant = 'hero' } = {}) {
  return `
    <figure class="art-plate art-plate--${variant}"
            data-inspect-type="art" data-inspect-id="${esc(art.id)}" tabindex="0" role="button"
            aria-label="${esc(art.title)} (${esc(art.medium)}) — drag corner to peel">
      <div class="peelable peel-frame peel-frame--art">
        <img class="peel-real" src="${esc(art.origSrc)}" alt="${esc(art.origCaption)}" />
        <div class="peel-top">
          <img class="peel-art" src="${esc(art.artSrc)}" alt="${esc(art.title)} in ${esc(art.medium)}" />
        </div>
        <div class="peel-flap-wrap" aria-hidden="true"><div class="peel-flap"></div></div>
        <div class="peel-hit" title="Drag corner to peel back and see real Maggie"></div>
      </div>
      <figcaption class="min-cap">
        <span class="cap-title">${esc(art.title)}</span>
        <span class="cap-meta">${esc(art.mediumShort)}</span>
      </figcaption>
    </figure>
  `;
}

function renderPhotoPrint(photo, { variant = 'card' } = {}) {
  return `
    <figure class="photo-print photo-print--${variant}"
            data-inspect-type="photo" data-inspect-id="${esc(photo.id)}" tabindex="0" role="button"
            aria-label="${esc(photo.title)} (${esc(photo.date)}) — drag corner to peel">
      <div class="peelable peel-frame peel-frame--photo">
        <img class="peel-real" src="${esc(photo.src)}" alt="Original photo: ${esc(photo.title)}" />
        <div class="peel-top">
          <img class="peel-art ${esc(photo.paperStyle)}" src="${esc(photo.src)}" alt="${esc(photo.title)}" />
          <div class="paper-grain-overlay" aria-hidden="true"></div>
        </div>
        <div class="peel-flap-wrap" aria-hidden="true"><div class="peel-flap"></div></div>
        <div class="peel-hit" title="Drag corner to peel off paper finish"></div>
      </div>
      <figcaption class="min-cap">
        <span class="cap-title">${esc(photo.title)}</span>
        <span class="cap-meta">${esc(photo.date)}</span>
      </figcaption>
    </figure>
  `;
}

function folio(num, side) {
  return `<footer class="page-num page-num--${side}">${num}</footer>`;
}

export function buildSpreadContent(spreadIndex, state = {}) {
  switch (spreadIndex) {
    // ==================== SPREAD 1: FRONTISPIECE & CONTENTS ====================
    case 1:
      return {
        leftHtml: `
          <div class="page-inner page-colophon">
            <div class="colophon-top">
              <span class="eyebrow">2024 — 2026</span>
              <h2 class="spread-h2">Maggie</h2>
            </div>
            <div class="colophon-art">
              ${renderArtPlate(ARTWORKS.origami, { variant: 'compact' })}
            </div>
            <p class="colophon-note">
              944 photographs &amp; 10 paper studies — grab any curled corner to peel back and reveal the real Maggie underneath.
            </p>
            ${folio('01', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner page-toc">
            <header class="page-head">
              <span class="eyebrow">CONTENTS</span>
              <h2 class="chapter-heading">Index</h2>
            </header>
            <ol class="toc-list">
              ${CHAPTERS.slice(2).map((ch) => `
                <li>
                  <button type="button" class="toc-row" data-goto="${ch.index}">
                    <span class="toc-roman">${ch.roman}</span>
                    <span class="toc-title">${esc(ch.title)}</span>
                    <span class="toc-dots" aria-hidden="true"></span>
                    <span class="toc-pg">${String(ch.index * 2 - 1).padStart(2, '0')}</span>
                  </button>
                </li>
              `).join('')}
            </ol>
            <p class="toc-whisper">Drag any bottom-right corner diagonally to peel back the paper.</p>
            ${folio('02', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 2: CHAPTER I · FIRST DAYS HOME (JAN – FEB 2024) ====================
    case 2:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">I · JAN – FEB 2024</span>
              <h2 class="chapter-heading">First Days Home</h2>
            </header>
            <div class="slot-grow">
              ${renderArtPlate(ARTWORKS.gouache, { variant: 'hero' })}
            </div>
            ${folio('03', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <header class="page-head page-head--quiet">
              <span class="eyebrow">DAY ONE &amp; FIRST WEEKS</span>
            </header>
            <div class="grid-trio">
              <div class="trio-top">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p938, { variant: 'wide' })}
              </div>
              <div class="trio-bot">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p941, { variant: 'sm' })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p932, { variant: 'sm' })}
              </div>
            </div>
            ${folio('04', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 3: CHAPTER II · THROUGH THE YEARS (2024 → 2026) ====================
    case 3:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">II · 2024 – 2026</span>
              <h2 class="chapter-heading">Through the Years</h2>
            </header>
            <div class="slot-grow">
              ${renderArtPlate(ARTWORKS.cutpaper, { variant: 'hero' })}
            </div>
            ${folio('05', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <header class="page-head page-head--quiet">
              <span class="eyebrow">2024 · 2025 · 2026</span>
            </header>
            <div class="years-grid">
              <div class="year-row">
                <span class="year-tag">2024</span>
                <div class="year-pair">
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p934, { variant: 'mini' })}
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p879, { variant: 'mini' })}
                </div>
              </div>
              <div class="year-row">
                <span class="year-tag">2025</span>
                <div class="year-pair">
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p400, { variant: 'mini' })}
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p353, { variant: 'mini' })}
                </div>
              </div>
              <div class="year-row">
                <span class="year-tag">2026</span>
                <div class="year-pair">
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p232, { variant: 'mini' })}
                  ${renderPhotoPrint(MILESTONE_PHOTOS.p58, { variant: 'mini' })}
                </div>
              </div>
            </div>
            ${folio('06', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 4: CHAPTER III · SIGNATURE MAGGIE ====================
    case 4:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">III · QUIRKS &amp; POSES</span>
              <h2 class="chapter-heading">Signature Maggie</h2>
            </header>
            <div class="slot-grow slot-centered">
              ${renderArtPlate(ARTWORKS.watercolor, { variant: 'tall' })}
            </div>
            ${folio('07', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <header class="page-head page-head--quiet">
              <span class="eyebrow">SIDE-FLOP · SPHINX · SUNBEAMS</span>
            </header>
            <div class="grid-trio">
              <div class="trio-top">
                ${renderArtPlate(ARTWORKS.embroidery, { variant: 'wide' })}
              </div>
              <div class="trio-bot">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p458, { variant: 'sm' })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p890, { variant: 'sm' })}
              </div>
            </div>
            ${folio('08', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 5: CHAPTER IV · BIG OUTINGS ====================
    case 5:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">IV · EXPEDITIONS</span>
              <h2 class="chapter-heading">Big Outings</h2>
            </header>
            <div class="slot-grow">
              ${renderArtPlate(ARTWORKS.cyanotype, { variant: 'hero' })}
            </div>
            ${folio('09', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <header class="page-head page-head--quiet">
              <span class="eyebrow">TRAILS · DUCKS · CAR RIDES</span>
            </header>
            <div class="grid-outings">
              <div class="outings-left">
                ${renderArtPlate(ARTWORKS.risograph, { variant: 'tall' })}
              </div>
              <div class="outings-right">
                ${renderPhotoPrint(MILESTONE_PHOTOS.p630, { variant: 'strip' })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p857, { variant: 'strip' })}
                ${renderPhotoPrint(MILESTONE_PHOTOS.p546, { variant: 'strip' })}
              </div>
            </div>
            ${folio('10', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 6: CHAPTER V · COZY SEASONS ====================
    case 6:
      return {
        leftHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">V · INDOOR SEASONS</span>
              <h2 class="chapter-heading">Cozy Seasons</h2>
            </header>
            <div class="slot-grow slot-centered">
              ${renderArtPlate(ARTWORKS.linocut, { variant: 'tall' })}
            </div>
            ${folio('11', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <header class="page-head page-head--quiet">
              <span class="eyebrow">BLANKIES · BOWS · TREATS</span>
            </header>
            <div class="grid-quad">
              ${renderPhotoPrint(MILESTONE_PHOTOS.p433, { variant: 'quad' })}
              ${renderPhotoPrint(MILESTONE_PHOTOS.p50, { variant: 'quad' })}
              ${renderPhotoPrint(MILESTONE_PHOTOS.p596, { variant: 'quad' })}
              ${renderPhotoPrint(MILESTONE_PHOTOS.p848, { variant: 'quad' })}
            </div>
            ${folio('12', 'right')}
          </div>
        `,
      };

    // ==================== SPREAD 7: CHAPTER VI · MAGGIE IN 8 MEDIUMS ====================
    case 7: {
      const renderMedium = (item) => `
        <figure class="medium-card" data-inspect-type="art" data-inspect-id="${esc(item.id)}" tabindex="0" role="button"
                aria-label="Plate ${item.num}: ${esc(item.medium)} — drag corner to peel">
          <div class="peelable peel-frame peel-frame--art">
            <img class="peel-real" src="${esc(item.origSrc)}" alt="${esc(item.origCaption)}" />
            <div class="peel-top">
              <img class="peel-art" src="${esc(item.artSrc)}" alt="${esc(item.title)} — ${esc(item.medium)}" />
            </div>
            <div class="peel-flap-wrap" aria-hidden="true"><div class="peel-flap"></div></div>
            <div class="peel-hit" title="Drag corner to peel back"></div>
          </div>
          <figcaption class="min-cap">
            <span class="cap-title">${esc(item.mediumShort)}</span>
            <span class="cap-meta">${item.num}</span>
          </figcaption>
        </figure>
      `;

      return {
        leftHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">VI · EXHIBITION</span>
              <h2 class="chapter-heading">8 Art Mediums</h2>
            </header>
            <div class="grid-quad">
              ${EIGHT_MEDIUMS.slice(0, 4).map(renderMedium).join('')}
            </div>
            ${folio('13', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <header class="page-head page-head--quiet">
              <span class="eyebrow">PLATES 05 – 08</span>
            </header>
            <div class="grid-quad">
              ${EIGHT_MEDIUMS.slice(4, 8).map(renderMedium).join('')}
            </div>
            ${folio('14', 'right')}
          </div>
        `,
      };
    }

    // ==================== SPREAD 8: CHAPTER VII · BACK-POCKET ARCHIVE ====================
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
        ['all', 'All 944'],
        ['early', 'Early ’24'],
        ['2024', '2024'],
        ['2025', '2025'],
        ['2026', '2026'],
      ];

      const drawnHtml = drawn
        ? `
          <figure class="drawn-print" data-inspect-type="archive" data-archive-id="${drawn.id}" tabindex="0" role="button">
            <div class="peelable peel-frame peel-frame--photo">
              <img class="peel-real" src="${esc(drawn.u)}=w750" alt="Real Maggie photo #${drawn.id}" />
              <div class="peel-top">
                <img class="peel-art ${esc(finish)}" src="${esc(drawn.u)}=w750" alt="Maggie #${drawn.id} in paper finish" />
                <div class="paper-grain-overlay" aria-hidden="true"></div>
              </div>
              <div class="peel-flap-wrap" aria-hidden="true"><div class="peel-flap"></div></div>
              <div class="peel-hit" title="Drag corner to peel back to original color"></div>
            </div>
            <figcaption class="min-cap">
              <span class="cap-title">${esc(drawn.dateLabel)}</span>
              <span class="cap-meta">#${drawn.id}</span>
            </figcaption>
          </figure>
        `
        : `<div class="drawn-empty">Opening archive…</div>`;

      const pinnedHtml = pinned.map((item, idx) => `
        <figure class="pinned-card" data-inspect-type="archive" data-archive-id="${item.id}" data-archive-finish="${esc(item.finish)}" tabindex="0" role="button">
          <button type="button" class="unpin-btn" data-unpin-idx="${idx}" title="Remove print" aria-label="Remove">×</button>
          <div class="peelable peel-frame peel-frame--photo">
            <img class="peel-real" src="${esc(item.u)}=w540" alt="Real Maggie #${item.id}" />
            <div class="peel-top">
              <img class="peel-art ${esc(item.finish)}" src="${esc(item.u)}=w540" alt="Pinned Maggie #${item.id}" />
              <div class="paper-grain-overlay" aria-hidden="true"></div>
            </div>
            <div class="peel-flap-wrap" aria-hidden="true"><div class="peel-flap"></div></div>
            <div class="peel-hit" title="Drag corner to peel"></div>
          </div>
          <figcaption class="min-cap">
            <span class="cap-title">${esc(item.dateLabel)}</span>
            <span class="cap-meta">${esc(item.finishLabel)}</span>
          </figcaption>
        </figure>
      `).join('');

      return {
        leftHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">VII · 944 ARCHIVE PRINTS</span>
              <h2 class="chapter-heading">The Back Pocket</h2>
            </header>

            <div class="pocket-filters">
              <div class="chip-row" role="group" aria-label="Era">
                ${eras.map(([k, lbl]) => `<button type="button" class="min-chip ${era === k ? 'is-active' : ''}" data-pocket-era="${k}">${lbl}</button>`).join('')}
              </div>
              <div class="chip-row" role="group" aria-label="Paper finish">
                ${finishes.map(([k, lbl]) => `<button type="button" class="min-chip ${finish === k ? 'is-active' : ''}" data-pocket-finish="${k}">${lbl}</button>`).join('')}
              </div>
            </div>

            <div class="drawn-wrap">
              ${drawnHtml}
            </div>

            <div class="pocket-bar">
              <button type="button" class="btn-min btn-min--ink" data-pocket-draw>Draw New Print</button>
              <button type="button" class="btn-min" data-pocket-pin>Pin to Page →</button>
            </div>
            ${folio('15', 'left')}
          </div>
        `,
        rightHtml: `
          <div class="page-inner">
            <header class="page-head">
              <span class="eyebrow">KEEPSAKE SHEET</span>
              <h2 class="chapter-heading">Pinned Prints</h2>
            </header>
            <div class="grid-quad">
              ${pinnedHtml}
            </div>
            ${folio('16', 'right')}
          </div>
        `,
      };
    }

    default:
      return { leftHtml: '', rightHtml: '' };
  }
}
