// The model's geometry, shared by its drawing and its scene, in the drawing's own units: the wire's
// line is y = 0 and the input layer's nodes are centered on x = 0.
// Design: docs/intent/journey/contact/contact-design.md § The model

/** A node's radius, and the distance between neighboring nodes' middles in a layer. */
export const R = 13;
export const NODE_GAP = 36;
export type LayerKind = 'input' | 'hidden' | 'unfinished';
/** The layers, left to right: where each column of nodes stands and how many nodes it holds. */
export const layers: { x: number; n: number; kind: LayerKind }[] = [
  { x: 0, n: 5, kind: 'input' },
  { x: 96, n: 5, kind: 'hidden' },
  { x: 192, n: 5, kind: 'hidden' },
  { x: 318, n: 5, kind: 'unfinished' },
  { x: 414, n: 3, kind: 'unfinished' },
];
/** Node `j` of a layer of `n`'s middle, the layer centered on the wire's line. */
export const nodeY = (j: number, n: number) => (j - (n - 1) / 2) * NODE_GAP;
/** Where the tokens rest: midway between the last built layer and the first unfinished one. */
export const COLUMN_X = (192 + R + 318 - R) / 2;
/** Distance between neighboring tokens' middles in the column. */
export const PITCH = 24;
/** Token `i` of `n`'s middle in the column, the column centered on the wire's line. */
export const columnY = (i: number, n: number) => (i - (n - 1) / 2) * PITCH;
/** The sign's board: standing in front of the unfinished layers, nearer the viewer, so lower down,
 *  its legs reaching below their lowest nodes. */
export const SIGN = { x: 314, y: 12, w: 104, h: 58, foot: 108 };
/** The drawing's box: the layers and the sign in front of them, its middle on the wire's line. */
export const BOX = { x: -20, y: -114, w: 453, h: 228 };
