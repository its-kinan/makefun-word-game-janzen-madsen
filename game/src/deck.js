// Dealing the heist: which vaults appear, in what order, and which tiles
// each vault offers. A vault shows one clue and four tiles — the answer,
// the hint word itself (the trap: same sound, wrong meaning) and two real
// words borrowed from other pairs. A double vault shows two clues and six
// tiles, and the player must crack both clues before the clock runs out.

import { DOUBLE_VAULT_ROUNDS, PAIRS, ROUNDS } from './config.js';
import { shuffle } from './random.js';

/** All the words that are never the answer or the hint of this vault. */
function otherWords(pair, used) {
  const words = [];
  for (const other of PAIRS) {
    if (other === pair) continue;
    for (const word of [other.hint, other.answer]) {
      if (word !== pair.hint && word !== pair.answer && !used.has(word)) words.push(word);
    }
  }
  return words;
}

function buildVault(pair, isDouble, rng, sparePairs) {
  const tiles = [];
  const used = new Set([pair.hint, pair.answer]);
  tiles.push({ word: pair.answer, correct: true, pair });
  tiles.push({ word: pair.hint, correct: false, pair });
  const pool = shuffle(otherWords(pair, used), rng);
  for (const word of pool.slice(0, 2)) tiles.push({ word, correct: false, pair: null });
  if (isDouble) {
    const second = sparePairs[0];
    used.add(second.hint);
    used.add(second.answer);
    tiles.push({ word: second.answer, correct: true, pair: second });
    tiles.push({ word: second.hint, correct: false, pair: second });
  }
  return {
    clues: isDouble ? [pair, sparePairs[0]] : [pair],
    tiles: shuffle(tiles, rng),
    isDouble,
  };
}

/**
 * Deal `ROUNDS` vaults from a seeded shuffle of the pairs. Vaults 4 and 8
 * are double vaults and borrow their second clue from the next pair in the
 * shuffled order, so a heist never repeats a pair.
 */
export function dealHeist(rng) {
  const order = shuffle(PAIRS, rng);
  const vaults = [];
  let cursor = 0;
  for (let round = 1; round <= ROUNDS; round += 1) {
    const isDouble = DOUBLE_VAULT_ROUNDS.includes(round);
    const pair = order[cursor];
    cursor += 1;
    const spare = isDouble ? [order[cursor]] : [];
    if (isDouble) cursor += 1;
    vaults.push(buildVault(pair, isDouble, rng, spare));
  }
  return vaults;
}
