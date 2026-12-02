// Keyboard + mouse, in logical 1280x720 coordinates. Clicks land on tiles,
// keys 1–6 pick tiles, Space / Enter confirms, P pauses. The canvas is
// scaled by CSS, so client pixels are mapped back to logical ones.

import { FIELD } from './config.js';
import { layoutTiles } from './render.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

/** `getState` returns the live world state for tile hit-testing. */
export function createInput(canvas, getState) {
  let actions = 0;
  let tilePick = -1;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function tileAt(point) {
    for (const rect of layoutTiles(getState())) {
      if (point.x >= rect.x && point.x <= rect.x + rect.w
        && point.y >= rect.y && point.y <= rect.y + rect.h) return rect.index;
    }
    return -1;
  }

  canvas.addEventListener('click', (event) => {
    const picked = tileAt(toLogical(event));
    if (picked >= 0) tilePick = picked;
    // A click anywhere else confirms (start / play again).
    actions |= ACTION_CONFIRM;
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (/^Digit[1-6]$/.test(event.code)) {
      tilePick = Number(event.code.slice(5)) - 1;
    }
  });

  return {
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
    takeTile() {
      const out = tilePick;
      tilePick = -1;
      return out;
    },
  };
}
