// The transformer's geometry, shared by its drawing and its scene, in the drawing's own units: the
// wire's line is y = 0 and the embedding slab's left side is x = 0.
// Design: docs/intent/journey/contact/contact-design.md § The transformer

/** A slab's front face, and how far its top and side faces reach back. */
export const SLAB = { W: 34, H: 150, DX: 10, DY: 8 };
export type SlabKind = 'embedding' | 'attention' | 'feed-forward' | 'unfinished';
export const slabs: { x: number; kind: SlabKind }[] = [
  { x: 0, kind: 'embedding' },
  { x: 62, kind: 'attention' },
  { x: 110, kind: 'feed-forward' },
  { x: 172, kind: 'attention' },
  { x: 220, kind: 'feed-forward' },
  { x: 316, kind: 'unfinished' },
  { x: 364, kind: 'unfinished' },
];
/** Where the tokens rest: midway between the last built slab's back and the first unfinished slab. */
export const COLUMN_X = (220 + SLAB.W + SLAB.DX + 316) / 2;
/** Distance between neighboring tokens' middles in the column. */
export const PITCH = 24;
/** Token `i` of `n`'s middle in the column, the column centered on the wire's line. */
export const columnY = (i: number, n: number) => (i - (n - 1) / 2) * PITCH;
/** The sign's board: standing in front of the unfinished slabs, nearer the viewer, so lower down,
 *  its legs reaching below the slabs' base. */
export const SIGN = { x: 314, y: 6, w: 96, h: 58, foot: 100 };
/** The drawing's box: the slabs and the sign in front of them, centered on the wire's line. */
export const BOX = { x: -6, y: -106, w: 424, h: 212 };
