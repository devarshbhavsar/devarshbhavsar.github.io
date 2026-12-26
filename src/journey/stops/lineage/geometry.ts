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
/** The gathering point: half a node spacing past the last node. */
export const GATHER_X = nodeX(NODES - 1) + SPACING / 2;
/** The row of nodes, from the first circle's left edge to the last one's right edge. */
export const ROW = { left: -R, right: nodeX(NODES - 1) + R };
/** The drawing's box: the row with the rings' room around it, centered on the wire's line. The
 *  gathering point lies just outside it, to its right. */
const MID = (ROW.left + ROW.right) / 2;
const HALF_W = (ROW.right - ROW.left) / 2 + (RING_R - R) + 6;
export const BOX = { x: MID - HALF_W, y: -64, w: 2 * HALF_W, h: 128 };
/** How far the view is zoomed into the gathering point before the reveal and after the hand-off. */
export const ZOOM_IN = 16;
