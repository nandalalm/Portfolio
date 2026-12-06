/**
 * Boxes (x, y, w, h in the 1983×793 night art) of every light that can go
 * off. Shared by scripts/cut-lights-off.mjs, which bakes the darkened layer,
 * and StreetLife.tsx, which reveals one box of it at a time.
 */

/** House and station windows that switch on and off at random (the shop stays lit) */
export const WINDOW_BOXES = [
  // left house
  [0, 296, 23, 44],
  [30, 288, 55, 52],
  [0, 444, 89, 83],
  // two-storey house in the middle
  [625, 448, 27, 46],
  [754, 345, 72, 41],
  [752, 476, 83, 45],
  [944, 364, 41, 34],
  // station waiting room
  [1819, 474, 44, 40],
  [1925, 475, 18, 26],
];

/** The paper lantern and the three street lamp bulbs (the ones that dip in a power fluctuation) */
export const LAMP_BOXES = [
  [242, 408, 36, 81],
  [600, 238, 26, 26],
  [1204, 308, 26, 26],
  [1917, 310, 26, 26],
];

export const LIGHT_BOXES = [...WINDOW_BOXES, ...LAMP_BOXES];
