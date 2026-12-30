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

export type LayoutName = 'wide' | 'tall';

export interface Layout {
  /** Distance between neighboring nodes' middles. */
  spacing: number;
  /** The ring around a node holding the name. */
  ringR: number;
  /** The chevrons' size, against the wide spacing's. */
  chevron: number;
  nodeX(i: number): number;
  /** The gathering point as drawn, just past the last node's ring; the scene moves it so that a
   *  dot resting there stands `dotClear` pixels clear of the last circle at the drawing's scale. */
  gatherX: number;
  dotClear: number;
  /** The row of nodes, from the first circle's left edge to the last one's right edge. */
  row: { left: number; right: number };
  /** The drawing's box, centered on the wire's line and on the row: the row with the rings' room
   *  around it. The dot's room is kept outside the drawing, by the border, on both sides. */
  box: { x: number; y: number; w: number; h: number };
}

/** A spacing's geometry. */
function layout(o: { spacing: number; ringGap: number; chevron: number; dotClear: number }): Layout {
  const { spacing, chevron, dotClear } = o;
  const ringR = R + o.ringGap;
  const nodeX = (i: number) => i * spacing;
  const last = nodeX(NODES - 1);
  const room = ringR + 6;
  return { spacing, ringR, chevron, nodeX, gatherX: last + ringR + 16, dotClear, row: { left: -R, right: last + R }, box: { x: -room, y: -64, w: last + 2 * room, h: 128 } };
}

// @spec JOURNEY-LINEAGE-MAP-009, JOURNEY-LINEAGE-MAP-012, JOURNEY-LINEAGE-MAP-013, JOURNEY-LINEAGE-MAP-014
export const LAYOUTS: Record<LayoutName, Layout> = {
  wide: layout({ spacing: 160, ringGap: 8, chevron: 1, dotClear: 12 }),
  tall: layout({ spacing: 84, ringGap: 3, chevron: 1.1, dotClear: 3.5 }),
};
