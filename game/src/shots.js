// The screenshot scenes behind ?shot=start|play|double|end. Each one plays
// the real rules forward from a fresh world with a fixed seed, steered by
// an autopilot that always picks a correct tile, so every frame is what a
// short game really looks like and the same seed always gives the same
// frame. The end scene's pilot picks wrong on purpose twice, then runs the
// clock out, so it lands on the game-over screen the way a real player
// would.

import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 2;
const PLAY_SECONDS = 14;
const DOUBLE_SECONDS = 10;
const END_LIMIT_SECONDS = 600;

/** Advance the world `seconds` at fixed steps, stopping if it ends. */
function advance(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    if (world.step(STEP) & EVENT_OVER) return true;
  }
  return false;
}

/** Index of a tile that cracks the current clue (the first still open). */
function correctTile(world) {
  const state = world.state;
  const vault = state.vaults[state.round - 1];
  for (let i = 0; i < vault.tiles.length; i += 1) {
    const tile = vault.tiles[i];
    if (!tile.correct || state.picked.includes(i)) continue;
    if (vault.clues.some((c) => c === tile.pair)) return i;
  }
  return -1;
}

/** Index of a wrong tile (the hint word itself — the trap). */
function trapTile(world) {
  const state = world.state;
  const vault = state.vaults[state.round - 1];
  for (let i = 0; i < vault.tiles.length; i += 1) {
    if (!vault.tiles[i].correct && !state.picked.includes(i)) return i;
  }
  return -1;
}

function crackOne(world) {
  const tile = correctTile(world);
  if (tile >= 0) world.pick(tile);
}

function crackVault(world) {
  const before = world.state.round;
  while (world.state.round === before && !world.state.over) crackOne(world);
}

/**
 * Set `world` to the named scene and return the screen to draw over it
 * and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'double' && name !== 'end') {
    advance(world, START_SECONDS);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    crackVault(world);
    crackVault(world);
    advance(world, PLAY_SECONDS);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'double') {
    // Crack vaults 1–3, then stage vault 4 (the first double vault) with
    // one of its two locks already open.
    crackVault(world);
    crackVault(world);
    crackVault(world);
    crackOne(world);
    advance(world, 3);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // End: crack two vaults, fall for the trap twice, then let the clock
  // run out on the last key.
  crackVault(world);
  crackVault(world);
  const trap = trapTile(world);
  if (trap >= 0) world.pick(trap);
  const trap2 = trapTile(world);
  if (trap2 >= 0) world.pick(trap2);
  advance(world, END_LIMIT_SECONDS);
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
