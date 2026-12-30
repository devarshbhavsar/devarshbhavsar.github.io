# Lineage stop — EARS Specs

Design: `lineage-design.md`. "The map" is the lineage stop's drawn lineage map; "a node" is one of its four circles; "the lit nodes" are the chat node and the two bucket nodes. "The gathering point" is the point on the wire to the right of the last node described in `lineage-design.md § The map`. "The calendar circle" is the calendar node's circle. "The dot has gone in" means the calendar circle's left edge is at least the red dot's radius (14 pixels) left of the screen's horizontal middle, or the lineage stop's stage is in place or left of it. "The map is in view" means, in full-motion mode, that the dot has gone in, and in the other modes always. "The stop's progress" is flow's progress value for the lineage stop, 0 at its start and 1 at its end. "The stage is in place" means the lineage stop's stage is within 1 pixel of its place on screen. "The wire's line" is the horizontal line through the middle of the stage. "The pan" is the view's sideways movement from the buckets stop's stage to the lineage stop's, and how far it has gone is the fraction of a screen width the lineage stage has moved in from the right; "the arrival dot" is the red dot that rides in during the pan. "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes.

## The map

- [x] **JOURNEY-LINEAGE-MAP-001**: The lineage stop shall draw four nodes in a row in journey order (calendar, chat, first bucket, second bucket), each a `surface` circle with an `ink` outline holding a small icon, with a one-word label from the site's content file below it.
- [x] **JOURNEY-LINEAGE-MAP-002**: The lineage stop shall center every node vertically on the wire's line, within 2 pixels, with the nodes evenly spaced.
- [x] **JOURNEY-LINEAGE-MAP-003**: The lineage stop shall draw an `ink` chevron pointing right on the wire between each pair of neighboring nodes.
- [x] **JOURNEY-LINEAGE-MAP-004**: While the map is in view, the lineage stop shall draw an `accent` ring around each lit node and color its label `accent`, and draw no ring around the other nodes.
- [x] **JOURNEY-LINEAGE-MAP-005**: While the map is in view and the screen is at least as wide as it is tall, the lineage stop shall make the map's row of nodes between 40% and 68% of the screen's width, with the map's border centered on the screen within 2 pixels.
- [x] **JOURNEY-LINEAGE-MAP-006**: While the map is in view and the screen is taller than it is wide, the lineage stop shall make the map's row of nodes between 40% and 70% of the screen's width, with the map's border centered on the screen within 2 pixels.
- [x] **JOURNEY-LINEAGE-MAP-009**: While the screen is taller than it is wide, the lineage stop shall draw each node's circle at least 6.5% of the screen's width across.
- [x] **JOURNEY-LINEAGE-MAP-010**: While the screen is taller than it is wide, the lineage stop shall show the node labels at no less than 12 pixels, or 3% of the screen's width where the screen is narrower than 380 pixels, with at least 3 pixels between neighboring labels.
- [x] **JOURNEY-LINEAGE-MAP-011**: When the screen's shape changes between wider-than-tall and taller-than-wide, the lineage stop shall swap the map between its wide and tall spacing without a reload.
- [x] **JOURNEY-LINEAGE-MAP-012**: While the map is in view, the lineage stop shall center the map's row of nodes on the screen within 2 pixels.
- [x] **JOURNEY-LINEAGE-MAP-013**: The lineage stop shall keep a red dot resting at the gathering point at least 3 pixels clear of the last node's circle.
- [x] **JOURNEY-LINEAGE-MAP-014**: While the map is in view and the screen is taller than it is wide, the lineage stop shall draw each chevron at least 8 pixels tall and at least 2.5 pixels clear of the circles and rings on both sides of it.
- [x] **JOURNEY-LINEAGE-MAP-007**: While the map is in view, the lineage stop shall keep the map's border, and any red dot at the gathering point, wholly left of the scroll-to-continue pill.
- [x] **JOURNEY-LINEAGE-MAP-008**: The lineage stop shall place the gathering point on the wire's line right of the last node's ring and inside the map's border.

## Arriving

- [x] **JOURNEY-LINEAGE-ARRIVE-001**: While the page is in full-motion mode, the dot has not gone in and the pan is under way but less than half done, the lineage stop shall show the arrival dot on the wire's line between where the wire left the second bucket when the pan began and the screen's horizontal middle, further from the bucket's point, relative to the wire, the further the pan has gone.
- [x] **JOURNEY-LINEAGE-ARRIVE-006**: While the page is in full-motion mode, the dot has not gone in and the pan is at least half done, the lineage stop shall show the arrival dot on the wire's line at the screen's horizontal middle, within 3 pixels.
- [x] **JOURNEY-LINEAGE-ARRIVE-003**: The lineage stop shall never show any part of the arrival dot left of the point where the wire leaves the second bucket.
- [x] **JOURNEY-LINEAGE-ARRIVE-005**: The lineage stop shall never show any part of the arrival dot right of the calendar circle's left edge.
- [x] **JOURNEY-LINEAGE-ARRIVE-004**: While the dot has gone in or the pan has not begun, the lineage stop shall not show the arrival dot.
- [x] **JOURNEY-LINEAGE-ARRIVE-007**: While the page is in full-motion mode, the lineage stop shall draw the map whole and unzoomed, moving with its stage, from the moment the stage starts sliding in.
- [x] **JOURNEY-LINEAGE-ARRIVE-008**: While the page is in full-motion mode and the dot has not gone in, the lineage stop shall draw no ring around any node.
- [x] **JOURNEY-LINEAGE-ARRIVE-009**: When the dot has gone in, the lineage stop shall show every lit node's ring at full size around its node, and the map's border, in the same frame.
- [x] **JOURNEY-LINEAGE-ARRIVE-010**: When the visitor scrolls from the lineage stop back toward the buckets, the lineage stop shall show the arrival as it shows at each pan value on the way in, the dot riding back into the second bucket.

## The hand-off

- [x] **JOURNEY-LINEAGE-HAND-001**: While the page is in full-motion mode, the map is in view and the stop's progress is above 0, the lineage stop shall draw the lit nodes' rings moving along the wire toward the gathering point, reaching it at progress 0.85.
- [x] **JOURNEY-LINEAGE-HAND-002**: While the page is in full-motion mode, the map is in view and the stop's progress is at least 0.85, the lineage stop shall show the red dot at the gathering point and no ring.
- [x] **JOURNEY-LINEAGE-HAND-003**: While the page is in full-motion mode and the map is in view, the lineage stop shall show the whole map unzoomed and fully opaque at every progress value.
- [x] **JOURNEY-LINEAGE-HAND-004**: While the lineage stop's stage is moving off screen toward the left, the lineage stop shall not show the red dot.
- [x] **JOURNEY-LINEAGE-HAND-005**: While the stop's progress is 0 and the map is in view, the lineage stop shall show the whole map with the lit nodes' rings and no dot.

## The popup control

- [x] **JOURNEY-LINEAGE-POPUP-001**: The lineage stop shall make the map its popup control, so that activating it opens the lineage stop's popup.
- [x] **JOURNEY-LINEAGE-POPUP-002**: While the map is in view, the lineage stop shall show one `highlight` border around the map, pulsing in full-motion mode and steady otherwise.
- [x] **JOURNEY-LINEAGE-POPUP-003**: While the page is in full-motion mode and the map is not in view, the lineage stop shall show no border.

## Floating text

- [x] **JOURNEY-LINEAGE-TEXT-001**: The lineage stop shall show, centered below the map, a title and below it a smaller line, both from the site's content file.
- [x] **JOURNEY-LINEAGE-TEXT-002**: While the page is in full-motion mode and the map is not in view, the lineage stop shall hide its floating text.

## Modes

- [x] **JOURNEY-LINEAGE-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the lineage stop shall show the whole map with the lit nodes' rings and no dot.
