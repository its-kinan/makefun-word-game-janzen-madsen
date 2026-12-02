// Painting the heist: title, play, pause and game-over screens on one
// 1280x720 canvas, plus the tile layout the input layer hit-tests against.

import { FIELD, FONT, PALETTE, RANKS, ROUNDS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TILE_W = 300;
const TILE_H = 92;
const TILE_GAP = 24;

/** Tile rectangles for the current vault, in logical 1280x720 coords. */
export function layoutTiles(state) {
  const vault = state.vaults[state.round - 1];
  if (!vault) return [];
  const count = vault.tiles.length;
  const cols = count <= 4 ? 2 : 3;
  const rows = Math.ceil(count / cols);
  const totalW = cols * TILE_W + (cols - 1) * TILE_GAP;
  const startX = (FIELD.width - totalW) / 2;
  const startY = 424;
  return vault.tiles.map((tile, i) => ({
    index: i,
    word: tile.word,
    x: startX + (i % cols) * (TILE_W + TILE_GAP),
    y: startY + Math.floor(i / cols) * (TILE_H + TILE_GAP),
    w: TILE_W,
    h: TILE_H,
    rows,
  }));
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  // Frame counter for the title screen's pulse: deterministic, no clock.
  let frame = 0;

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, color, align = 'center', weight = 700) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function wrap(str, maxWidth, size, weight = 400) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    const words = str.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = trial;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawHeader(state, best) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 64, FIELD.width, 2);
    text('HOMOPHONE HEIST', 32, 33, 26, PALETTE.gold, 'left');
    text(`SCORE  ${state.score}`, FIELD.width / 2, 33, 24, PALETTE.cream);
    text('KEYS', FIELD.width - 150, 33, 16, PALETTE.muted, 'left');
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(FIELD.width - 104 + i * 26, 33, 9, 0, Math.PI * 2);
      ctx.fillStyle = i < state.keys ? PALETTE.gold : '#3a3049';
      ctx.fill();
      ctx.strokeStyle = PALETTE.goldDim;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawVault(state) {
    const vault = state.vaults[state.round - 1];
    if (!vault) return;
    const panelY = 92;
    ctx.fillStyle = PALETTE.panel;
    rr(240, panelY, 800, 250, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    const tag = vault.isDouble ? `VAULT ${state.round} / ${ROUNDS}  ·  DOUBLE VAULT — CRACK BOTH CLUES` : `VAULT ${state.round} / ${ROUNDS}`;
    text(tag, FIELD.width / 2, panelY + 30, 19, PALETTE.vault);
    const clues = vault.clues;
    if (clues.length === 1) {
      text(`It sounds like “${clues[0].hint}”`, FIELD.width / 2, panelY + 92, 40, PALETTE.cream);
      text(`…but it means: ${clues[0].clue}`, FIELD.width / 2, panelY + 152, 24, PALETTE.muted);
      text('Pick the spelling that matches the meaning — not the word you heard.', FIELD.width / 2, panelY + 205, 19, PALETTE.gold);
    } else {
      text(`It sounds like “${clues[0].hint}”  +  “${clues[1].hint}”`, FIELD.width / 2, panelY + 88, 34, PALETTE.cream);
      const left = wrap(`1 · ${clues[0].clue}`, 360, 20);
      const right = wrap(`2 · ${clues[1].clue}`, 360, 20);
      left.forEach((line, i) => text(line, 420, panelY + 148 + i * 26, 20, PALETTE.muted));
      right.forEach((line, i) => text(line, 860, panelY + 148 + i * 26, 20, PALETTE.muted));
      text('Crack BOTH clues before the clock runs out.', FIELD.width / 2, panelY + 212, 19, PALETTE.gold);
    }
    // Timer bar.
    const frac = Math.max(0, state.timeLeft / state.timeMax);
    ctx.fillStyle = '#3a3049';
    rr(240, 356, 800, 16, 8);
    ctx.fill();
    ctx.fillStyle = frac < 0.25 ? PALETTE.timerLow : PALETTE.timer;
    if (frac > 0) {
      rr(240, 356, 800 * frac, 16, 8);
      ctx.fill();
    }
    text(`${Math.ceil(state.timeLeft)}s`, FIELD.width / 2, 396, 18, frac < 0.25 ? PALETTE.timerLow : PALETTE.muted);
  }

  function drawTiles(state) {
    const vault = state.vaults[state.round - 1];
    if (!vault) return;
    for (const rect of layoutTiles(state)) {
      const tile = vault.tiles[rect.index];
      const picked = state.picked.includes(rect.index);
      const done = picked && tile.correct;
      const bad = picked && !tile.correct;
      ctx.fillStyle = done ? '#1f4d33' : bad ? '#4d1f1f' : PALETTE.tile;
      rr(rect.x, rect.y, rect.w, rect.h, 14);
      ctx.fill();
      ctx.strokeStyle = done ? PALETTE.good : bad ? PALETTE.bad : PALETTE.tileEdge;
      ctx.lineWidth = 3;
      ctx.stroke();
      const key = String(rect.index + 1);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `700 15px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(key, rect.x + 16, rect.y + 20);
      text(tile.word, rect.x + rect.w / 2, rect.y + rect.h / 2 + 4, 30, done ? PALETTE.good : bad ? PALETTE.bad : PALETTE.cream);
      if (done) text('✓ CRACKED', rect.x + rect.w - 16, rect.y + 20, 14, PALETTE.good, 'right');
      if (bad) text('✗ WRONG', rect.x + rect.w - 16, rect.y + 20, 14, PALETTE.bad, 'right');
    }
  }

  function drawFooter(state, best) {
    const cracked = state.log.filter((entry) => entry.right).map((entry) => entry.word);
    text(`STREAK  ${state.streak}   ·   BEST STREAK  ${state.bestStreak}   ·   CRACKED  ${state.cracked}/${ROUNDS}   ·   BEST  ${best}`, FIELD.width / 2, 668, 18, PALETTE.muted);
    if (cracked.length > 0) {
      text(`Loot so far: ${cracked.join('  ·  ')}`, FIELD.width / 2, 696, 16, PALETTE.goldDim);
    } else {
      text('Click a tile or press 1–6  ·  P pauses  ·  the hint word itself is the trap', FIELD.width / 2, 696, 16, PALETTE.muted);
    }
  }

  function drawBanner(state) {
    if (state.bannerTime <= 0 || !state.banner) return;
    const good = state.banner.startsWith('CRACKED') || state.banner.startsWith('ONE LOCK');
    ctx.fillStyle = good ? '#1f4d33' : '#4d1f1f';
    rr(340, 300, 600, 52, 12);
    ctx.fill();
    ctx.strokeStyle = good ? PALETTE.good : PALETTE.bad;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(state.banner, FIELD.width / 2, 327, 22, good ? PALETTE.good : PALETTE.bad);
  }

  function drawTitle(state, best) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('🔑', FIELD.width / 2, 78, 44, PALETTE.gold);
    text('HOMOPHONE HEIST', FIELD.width / 2, 140, 64, PALETTE.gold);
    text('Same sound. Different spelling. Only one opens the vault.', FIELD.width / 2, 188, 24, PALETTE.cream);
    ctx.fillStyle = PALETTE.panel;
    rr(240, 224, 800, 300, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('HOW TO PLAY', FIELD.width / 2, 256, 22, PALETTE.vault);
    const rules = [
      '1 · Each vault shows a word you HEAR and a clue for what it MEANS.',
      '2 · Pick the spelling that matches the meaning. The word you heard',
      '      is on the tiles too — same sound, wrong meaning. That is the trap.',
      '3 · Crack the vault before the clock runs out. A wrong pick, or the',
      '      clock hitting zero, costs a key. Lose all 3 keys and you are caught.',
      '4 · Vaults 4 and 8 are DOUBLE VAULTS: two clues, six tiles, both locks.',
      '      Streaks pay: every vault in a row adds +25 per vault to the next.',
    ];
    rules.forEach((line, i) => text(line, FIELD.width / 2, 292 + i * 30, 20, PALETTE.cream, 'center', 400));
    text('CLICK A TILE  or press 1–6  ·  SPACE starts  ·  P pauses', FIELD.width / 2, 556, 20, PALETTE.muted);
    text(`BEST HEIST  ${best}`, FIELD.width / 2, 592, 20, PALETTE.goldDim);
    const pulse = 0.65 + 0.35 * Math.sin(frame / 18);
    ctx.globalAlpha = pulse;
    text('— PRESS SPACE OR CLICK TO START —', FIELD.width / 2, 648, 24, PALETTE.gold);
    ctx.globalAlpha = 1;
  }

  function drawOver(state, best) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const caught = state.keys <= 0 && state.cracked < ROUNDS;
    text(caught ? 'CAUGHT!' : 'HEIST COMPLETE!', FIELD.width / 2, 110, 56, caught ? PALETTE.bad : PALETTE.gold);
    const rank = RANKS.find((r) => state.cracked >= r.min) ?? RANKS[RANKS.length - 1];
    text(`RANK: ${rank.title}`, FIELD.width / 2, 168, 26, PALETTE.cream);
    text(`SCORE  ${state.score}      ·      BEST  ${best}`, FIELD.width / 2, 216, 26, PALETTE.gold);
    text(`Vaults cracked  ${state.cracked} / ${ROUNDS}      ·      Best streak  ${state.bestStreak}`, FIELD.width / 2, 258, 20, PALETTE.muted);
    const good = state.log.filter((entry) => entry.right);
    ctx.fillStyle = PALETTE.panel;
    rr(240, 292, 800, 260, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('THE LOOT — every word you cracked, and what it meant', FIELD.width / 2, 322, 19, PALETTE.vault);
    if (good.length === 0) {
      text('No vaults cracked this time. The sound fooled you — try again.', FIELD.width / 2, 400, 20, PALETTE.muted);
    } else {
      good.slice(0, 10).forEach((entry, i) => {
        const y = 356 + i * 20;
        text(entry.word, 420, y, 18, PALETTE.good, 'left');
        text(entry.clue, 640, y, 16, PALETTE.muted, 'left');
      });
    }
    text('— PRESS SPACE OR CLICK TO PLAY AGAIN —', FIELD.width / 2, 620, 22, PALETTE.gold);
    text('Homophone Heist · ten vaults · forty sound-alike pairs · no two heists alike', FIELD.width / 2, 664, 16, PALETTE.muted);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20, 16, 29, 0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('PAUSED', FIELD.width / 2, 330, 56, PALETTE.gold);
    text('Press P or Space to keep cracking vaults.', FIELD.width / 2, 390, 22, PALETTE.cream);
  }

  function draw(state, screen, best) {
    frame += 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawOver(state, best);
      return;
    }
    drawHeader(state, best);
    drawVault(state);
    drawTiles(state);
    drawFooter(state, best);
    drawBanner(state);
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}
