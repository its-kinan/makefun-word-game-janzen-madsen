// The heist itself: score, keys, streak, clock, and what a pick does.
// Pure state — no drawing and no input here, so the shot stager can drive
// it step by step and a playtest can read it back.

import {
  BANNER_SECONDS, KEYS, ROUNDS, SCORE, TIME_DOUBLE, TIME_SINGLE,
} from './config.js';
import { dealHeist } from './deck.js';

export const EVENT_CRACKED = 1;
export const EVENT_JAMMED = 2;
export const EVENT_OVER = 4;
export const EVENT_WRONG = 8;

export function createWorld(rng) {
  const state = {
    vaults: [],
    round: 0,
    score: 0,
    keys: KEYS,
    streak: 0,
    bestStreak: 0,
    cracked: 0,
    timeLeft: TIME_SINGLE,
    timeMax: TIME_SINGLE,
    banner: '',
    bannerTime: 0,
    picked: [],
    over: false,
    won: false,
    log: [],
  };

  function vault() {
    return state.vaults[state.round - 1] ?? null;
  }

  function openVault() {
    const current = vault();
    state.timeMax = current.isDouble ? TIME_DOUBLE : TIME_SINGLE;
    state.timeLeft = state.timeMax;
    state.picked = [];
    // The banner is left alone on purpose: a CRACKED! / JAMMED! message
    // hangs over the next vault for its full second instead of vanishing
    // the moment the vault changes.
  }

  function reset() {
    state.vaults = dealHeist(rng);
    state.round = 1;
    state.score = 0;
    state.keys = KEYS;
    state.streak = 0;
    state.bestStreak = 0;
    state.cracked = 0;
    state.over = false;
    state.won = false;
    state.log = [];
    openVault();
  }

  function finishHeist() {
    state.over = true;
    state.won = state.cracked >= ROUNDS;
  }

  function nextVault() {
    if (state.keys <= 0) {
      finishHeist();
      return EVENT_OVER;
    }
    if (state.round >= ROUNDS) {
      finishHeist();
      return EVENT_OVER;
    }
    state.round += 1;
    openVault();
    return 0;
  }

  function loseKey(reason) {
    state.keys -= 1;
    state.streak = 0;
    state.banner = reason;
    state.bannerTime = BANNER_SECONDS;
    return nextVault() | EVENT_JAMMED;
  }

  /** Pick tile `index` of the current vault. Returns an event bitmask. */
  function pick(index) {
    if (state.over) return 0;
    const current = vault();
    if (!current || index < 0 || index >= current.tiles.length) return 0;
    if (state.picked.includes(index)) return 0;
    const tile = current.tiles[index];
    state.picked.push(index);
    if (!tile.correct) {
      state.log.push({ word: tile.word, right: false });
      return loseKey(`JAMMED! “${tile.word}” is the wrong spelling.`) | EVENT_WRONG;
    }
    const clue = current.clues.find((c) => c === tile.pair);
    state.log.push({ word: tile.word, right: true, clue: clue ? clue.clue : '' });
    const stillOpen = current.clues.some(
      (c) => !current.tiles.some((t, i) => t.correct && t.pair === c && state.picked.includes(i)),
    );
    if (stillOpen) {
      state.banner = `ONE LOCK OPEN — “${tile.word}” fits!`;
      state.bannerTime = BANNER_SECONDS;
      return EVENT_CRACKED;
    }
    const bonus = Math.ceil(state.timeLeft) * SCORE.perSecondLeft
      + state.streak * SCORE.perStreak
      + (current.isDouble ? SCORE.doubleBonus : 0);
    state.score += SCORE.base + bonus;
    state.cracked += 1;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    state.banner = `CRACKED! +${SCORE.base + bonus}`;
    state.bannerTime = BANNER_SECONDS;
    return nextVault() | EVENT_CRACKED;
  }

  /** Advance the clock by `dt` seconds. Returns an event bitmask. */
  function step(dt) {
    if (state.over) return 0;
    if (state.bannerTime > 0) state.bannerTime = Math.max(0, state.bannerTime - dt);
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.log.push({ word: '—', right: false });
      return loseKey('TIME UP — the vault sealed itself.');
    }
    return 0;
  }

  reset();
  return { state, reset, pick, step, vault };
}
