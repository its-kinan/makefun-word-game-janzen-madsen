// Homophone Heist — every tuning number, colour and word in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** One heist is this many vaults; vaults 4 and 8 are double vaults. */
export const ROUNDS = 10;
export const DOUBLE_VAULT_ROUNDS = [4, 8];

/** Seconds on the clock for a single vault / a double vault. */
export const TIME_SINGLE = 20;
export const TIME_DOUBLE = 32;

/** Keys are lives: a wrong pick or a timed-out vault costs one. */
export const KEYS = 3;

/** Scoring: a cracked vault pays this, plus what the clock has left. */
export const SCORE = {
  base: 100,
  perSecondLeft: 5,
  perStreak: 25,
  doubleBonus: 50,
};

/** How long the "CRACKED!" / "JAMMED!" banner hangs on screen. */
export const BANNER_SECONDS = 1.1;

/**
 * The word list. Each entry is one sound with two spellings: `hint` is the
 * word the vault shows, `answer` is the spelling the clue describes, and
 * `clue` is that meaning in plain words. All forty are common English
 * homophone pairs, written for this game.
 */
export const PAIRS = [
  { hint: 'KNIGHT', answer: 'NIGHT', clue: 'the dark hours after sunset' },
  { hint: 'FLOUR', answer: 'FLOWER', clue: 'it blooms in the garden in spring' },
  { hint: 'RIGHT', answer: 'WRITE', clue: 'put words down on paper' },
  { hint: 'PEACE', answer: 'PIECE', clue: 'one slice of the whole pie' },
  { hint: 'SEA', answer: 'SEE', clue: 'look at it with your eyes' },
  { hint: 'SUN', answer: 'SON', clue: "a parent's boy" },
  { hint: 'HEAR', answer: 'HERE', clue: 'in this very place' },
  { hint: 'WHERE', answer: 'WEAR', clue: 'put a coat on' },
  { hint: 'BARE', answer: 'BEAR', clue: 'the big animal of the forest' },
  { hint: 'BRAKE', answer: 'BREAK', clue: 'smash it into pieces' },
  { hint: 'CELL', answer: 'SELL', clue: 'trade it away for money' },
  { hint: 'DEAR', answer: 'DEER', clue: 'the animal with antlers' },
  { hint: 'HAIR', answer: 'HARE', clue: 'the long-eared jumper' },
  { hint: 'MAIL', answer: 'MALE', clue: 'a man, not a woman' },
  { hint: 'MEAT', answer: 'MEET', clue: 'gather together in one place' },
  { hint: 'PAIR', answer: 'PARE', clue: 'trim the skin off an apple' },
  { hint: 'RAIN', answer: 'REIGN', clue: "a king's rule over the land" },
  { hint: 'ROSE', answer: 'ROWS', clue: 'straight lines in a garden bed' },
  { hint: 'SAIL', answer: 'SALE', clue: 'a price cut in the shop' },
  { hint: 'STAIR', answer: 'STARE', clue: 'look hard at someone' },
  { hint: 'STEEL', answer: 'STEAL', clue: 'take it without asking' },
  { hint: 'TAIL', answer: 'TALE', clue: 'a story told by firelight' },
  { hint: 'TEA', answer: 'TEE', clue: 'the little peg a golf ball sits on' },
  { hint: 'WEEK', answer: 'WEAK', clue: 'not strong at all' },
  { hint: 'BLUE', answer: 'BLEW', clue: 'what the wind did yesterday' },
  { hint: 'WHOLE', answer: 'HOLE', clue: 'a gap dug in the ground' },
  { hint: 'GRATE', answer: 'GREAT', clue: 'really big and wonderful' },
  { hint: 'IDLE', answer: 'IDOL', clue: 'a pop star the fans worship' },
  { hint: 'KNEW', answer: 'NEW', clue: 'fresh out of the box' },
  { hint: 'ALOUD', answer: 'ALLOWED', clue: 'permitted to do it' },
  { hint: 'AISLE', answer: 'ISLE', clue: 'a small island in the sea' },
  { hint: 'BAIL', answer: 'BALE', clue: 'a bundle of hay' },
  { hint: 'CAPITAL', answer: 'CAPITOL', clue: 'the building where laws are made' },
  { hint: 'COUNCIL', answer: 'COUNSEL', clue: 'advice from a lawyer' },
  { hint: 'COARSE', answer: 'COURSE', clue: 'a class you take at school' },
  { hint: 'PRINCIPAL', answer: 'PRINCIPLE', clue: 'a rule you live by' },
  { hint: 'STATIONERY', answer: 'STATIONARY', clue: 'standing still, not moving' },
  { hint: 'WAIT', answer: 'WEIGHT', clue: 'how heavy something is' },
  { hint: 'WITCH', answer: 'WHICH', clue: 'the word that asks you to choose one' },
  { hint: 'CHEWS', answer: 'CHOOSE', clue: 'pick one of them' },
];

/** Rank titles for the end-of-heist report, by vaults cracked. */
export const RANKS = [
  { min: 10, title: 'MASTER CRACKSMAN' },
  { min: 8, title: 'VAULT WHISPERER' },
  { min: 6, title: 'SOUND THIEF' },
  { min: 4, title: 'LOCKPICK' },
  { min: 2, title: 'APPRENTICE' },
  { min: 0, title: 'TIN EAR' },
];

export const PALETTE = {
  backdrop: '#14101d',
  panel: '#221b31',
  panelEdge: '#4a3a68',
  gold: '#f2c94c',
  goldDim: '#b8932e',
  cream: '#f4ead2',
  muted: '#a89ec2',
  ink: '#1a1426',
  tile: '#2e2547',
  tileEdge: '#6b5a94',
  tileHot: '#3d3160',
  good: '#58d68d',
  bad: '#e5534b',
  timer: '#f2c94c',
  timerLow: '#e5534b',
  vault: '#8e7cc3',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'homophone-heist.best';
