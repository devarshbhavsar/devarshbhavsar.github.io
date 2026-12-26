# Lineage stop — EARS Specs

Design: `lineage-design.md`. "The map" is the lineage stop's drawn lineage map; "a node" is one of its four circles; "the lit nodes" are the chat node and the two bucket nodes. "The gathering point" is the point on the wire to the right of the last node described in `lineage-design.md § The map`. "The map is in view" means the reveal's pull-back has finished and the view is zoomed in by less than 5% of the way to the zoom the reveal starts from. "The stop's progress" is flow's progress value for the lineage stop, 0 at its start and 1 at its end. "The stage is in place" means the lineage stop's stage is within 1 pixel of its place on screen. "The wire's line" is the horizontal line through the middle of the stage. "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes.

## The map

- [x] **JOURNEY-LINEAGE-MAP-001**: The lineage stop shall draw four nodes in a row in journey order (calendar, chat, first bucket, second bucket), each a `surface` circle with an `ink` outline holding a small icon, with a one-word label from the site's content file below it.
- [x] **JOURNEY-LINEAGE-MAP-002**: The lineage stop shall center every node vertically on the wire's line, within 2 pixels, with the nodes evenly spaced.
- [x] **JOURNEY-LINEAGE-MAP-003**: The lineage stop shall draw an `ink` chevron pointing right on the wire between each pair of neighboring nodes.
- [x] **JOURNEY-LINEAGE-MAP-004**: While the map is in view, the lineage stop shall draw an `accent` ring around each lit node and color its label `accent`, and draw no ring around the other nodes.
- [x] **JOURNEY-LINEAGE-MAP-005**: While the map is in view and the screen is at least as wide as it is tall, the lineage stop shall make the map's row of nodes between 62% and 74% of the screen's width, centered within 2 pixels.
- [x] **JOURNEY-LINEAGE-MAP-006**: While the map is in view and the screen is taller than it is wide, the lineage stop shall make the map's row of nodes between 68% and 80% of the screen's width, centered within 2 pixels.

## The reveal

- [x] **JOURNEY-LINEAGE-REVEAL-001**: While the page is in full-motion mode and the reveal has not played, the lineage stop shall show the view zoomed into the gathering point, with no node visible.
- [x] **JOURNEY-LINEAGE-REVEAL-002**: When the pan into the lineage stop's stage is first at least three quarters done in full-motion mode, the lineage stop shall pull the view back until the whole map shows, over between 1.0 and 1.5 seconds.
- [x] **JOURNEY-LINEAGE-REVEAL-005**: While the reveal's pull-back plays, the lineage stop shall show the map at least half opaque from the pull-back's midpoint on.
- [x] **JOURNEY-LINEAGE-REVEAL-003**: When the pull-back ends, the lineage stop shall light the lit nodes' rings one after another from left to right, between 0.15 and 0.35 seconds apart.
- [x] **JOURNEY-LINEAGE-REVEAL-004**: Once the reveal has played, the lineage stop shall not play it again for the life of the page.

## The hand-off

- [x] **JOURNEY-LINEAGE-HAND-001**: While the page is in full-motion mode, the reveal has played and the stop's progress is above 0, the lineage stop shall draw the lit nodes' rings moving along the wire toward the gathering point, reaching it at progress 0.5.
- [x] **JOURNEY-LINEAGE-HAND-002**: While the page is in full-motion mode, the reveal has played and the stop's progress is at least 0.5, the lineage stop shall show the red dot at the gathering point and no ring.
- [x] **JOURNEY-LINEAGE-HAND-003**: While the page is in full-motion mode, the reveal has played and the stop's progress is above 0.3, the lineage stop shall zoom the view into the gathering point, reaching the zoom it starts the reveal from at progress 1.
- [x] **JOURNEY-LINEAGE-HAND-004**: While the lineage stop's stage is moving off screen toward the left, the lineage stop shall not show the red dot.
- [x] **JOURNEY-LINEAGE-HAND-005**: While the stop's progress is 0 and the reveal has played, the lineage stop shall show the whole map with the lit nodes' rings and no dot.

## The popup control

- [x] **JOURNEY-LINEAGE-POPUP-001**: The lineage stop shall make the map its popup control, so that activating it opens the lineage stop's popup.
- [x] **JOURNEY-LINEAGE-POPUP-002**: While the map is in view, the lineage stop shall show one `highlight` border around the map, pulsing in full-motion mode and steady otherwise.
- [x] **JOURNEY-LINEAGE-POPUP-003**: While the page is in full-motion mode and the map is not in view, the lineage stop shall show no border.

## Floating text

- [x] **JOURNEY-LINEAGE-TEXT-001**: The lineage stop shall show, centered below the map, a title and below it a smaller line, both from the site's content file.
- [x] **JOURNEY-LINEAGE-TEXT-002**: While the page is in full-motion mode and the map is not in view, the lineage stop shall hide its floating text.

## Modes

- [x] **JOURNEY-LINEAGE-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the lineage stop shall show the whole map with the lit nodes' rings, no dot and no zoom.
