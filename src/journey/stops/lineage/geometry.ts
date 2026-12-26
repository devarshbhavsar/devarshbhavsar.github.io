// The lineage map's geometry, shared by its drawing and its scene, in the map's own units: the
// wire's line is y = 0 and the first node's middle is x = 0.
// Design: docs/intent/journey/lineage/lineage-design.md § The map

/** Distance between neighboring nodes' middles. */
export const SPACING = 160;
/** A node's circle. */
export const R = 26;
/** The ring around a node holding the name. */
export const RING_R = R + 8;
export const NODES = 4;
export const nodeX = (i: number) => i * SPACING;
/** The nodes holding the visitor's name: the chat and the two buckets. */
export const LIT = [1, 2, 3];
/** The gathering point: just past the last node's ring. */
export const GATHER_X = nodeX(NODES - 1) + RING_R + 16;
/** Room kept around a dot resting at the gathering point. */
const DOT_ROOM = 36;
/** The row of nodes, from the first circle's left edge to the last one's right edge. */
export const ROW = { left: -R, right: nodeX(NODES - 1) + R };
/** The drawing's box, centered on the wire's line: the row with the rings' room around it, reaching
 *  right far enough to hold a dot resting at the gathering point. */
const LEFT = ROW.left - (RING_R - R) - 6;
const RIGHT = GATHER_X + DOT_ROOM + 6;
export const BOX = { x: LEFT, y: -64, w: RIGHT - LEFT, h: 128 };
