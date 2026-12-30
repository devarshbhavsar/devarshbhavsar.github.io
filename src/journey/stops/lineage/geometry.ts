// The lineage map's geometry, shared by its drawing and its scene, in the map's own units: the
// wire's line is y = 0 and the first node's middle is x = 0. The map has a wide spacing and a
// tall one: on a tall screen the nodes sit closer together, so each is drawn larger in the room
// a phone leaves beside the scroll-to-continue pill.
// Design: docs/intent/journey/lineage/lineage-design.md § The map

/** A node's circle. */
export const R = 26;
export const NODES = 4;
/** The nodes holding the visitor's name: the chat and the two buckets. */
export const LIT = [1, 2, 3];
/** Room kept around a dot resting at the gathering point. */
const DOT_ROOM = 36;

export type LayoutName = 'wide' | 'tall';

export interface Layout {
  /** Distance between neighboring nodes' middles. */
  spacing: number;
  /** The ring around a node holding the name. */
  ringR: number;
  /** The chevrons' size, against the wide spacing's. */
  chevron: number;
  nodeX(i: number): number;
  /** The gathering point: just past the last node's ring. */
  gatherX: number;
  /** The row of nodes, from the first circle's left edge to the last one's right edge. */
  row: { left: number; right: number };
  /** The drawing's box, centered on the wire's line: the row with the rings' room around it,
   *  reaching right far enough to hold a dot resting at the gathering point. */
  box: { x: number; y: number; w: number; h: number };
}

function layout(spacing: number, ringGap: number, chevron: number): Layout {
  const ringR = R + ringGap;
  const nodeX = (i: number) => i * spacing;
  const gatherX = nodeX(NODES - 1) + ringR + 16;
  const left = -ringR - 6;
  const right = gatherX + DOT_ROOM + 6;
  return { spacing, ringR, chevron, nodeX, gatherX, row: { left: -R, right: nodeX(NODES - 1) + R }, box: { x: left, y: -64, w: right - left, h: 128 } };
}

// @spec JOURNEY-LINEAGE-MAP-009
export const LAYOUTS: Record<LayoutName, Layout> = {
  wide: layout(160, 8, 1),
  tall: layout(76, 6, 0.7),
};
