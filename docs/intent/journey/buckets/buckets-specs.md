# Buckets stop — EARS Specs

Design: `buckets-design.md`. "The buckets" are the buckets stop's two drawn buckets; "the first bucket" is the left one and "the second bucket" the right one. "The pair" is the two buckets together. "The files" are the three drawn files; "a copy" is a file drawn leaving the first bucket for the second. "A round" is one pass of the copy described in `buckets-design.md § The copy`. "The wire's line" is the horizontal line level with the middle of the laptop stop's resting device's screen (`../laptop/laptop-design.md § Floating text and the wire`). "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes.

## The picture

- [x] **JOURNEY-BUCKETS-DRAW-001**: The buckets stop shall draw two buckets of the same drawing side by side, each an open-topped tapered cylinder with a rim and a band, in the `body`, `shade`, `dark` and `ink` roles, with no text or logo on them.
- [x] **JOURNEY-BUCKETS-DRAW-002**: The buckets stop shall center the pair horizontally on the screen, within 2 pixels.
- [x] **JOURNEY-BUCKETS-DRAW-003**: The buckets stop shall center each bucket vertically on the wire's line, within 2 pixels.
- [x] **JOURNEY-BUCKETS-DRAW-004**: While the screen is at least as wide as it is tall, the buckets stop shall make the pair between 45% and 55% of the screen's width.
- [x] **JOURNEY-BUCKETS-DRAW-005**: While the screen is taller than it is wide, the buckets stop shall make the pair between 65% and 75% of the screen's width.
- [x] **JOURNEY-BUCKETS-DRAW-006**: The buckets stop shall draw each bucket taller than it is wide.
- [x] **JOURNEY-BUCKETS-DRAW-007**: The buckets stop shall leave a gap between the two buckets of between 1.25 and 1.75 times a bucket's width.

## The wire

- [x] **JOURNEY-BUCKETS-WIRE-001**: While the page is in full-motion or reduced-motion mode, the buckets stop shall draw the wire on the wire's line from the stage's left edge to the middle of the first bucket's left side, from the middle of the first bucket's right side to the middle of the second bucket's left side, and from the middle of the second bucket's right side to the stage's right edge, within 2 pixels.
- [x] **JOURNEY-BUCKETS-WIRE-002**: While the page is in full-motion mode, the buckets stop shall draw its wire at the same height and width as the chat stop's wire, so that where the two stages meet the wire has no jog or gap.

## The files

- [x] **JOURNEY-BUCKETS-FILE-001**: The buckets stop shall draw each file as a sheet with a folded corner, filled in the `surface` role with an `ink` outline, carrying three short horizontal strokes standing for lines of text, the top stroke in the `accent` role and the other two in the `ink-muted` role, and no text.
- [x] **JOURNEY-BUCKETS-FILE-002**: The buckets stop shall draw three files in the first bucket.
- [x] **JOURNEY-BUCKETS-FILE-003**: While a file stands in a bucket, the buckets stop shall show its top stroke fully above that bucket's rim and hide the file's lower part behind the bucket's front.

## The copy

- [x] **JOURNEY-BUCKETS-COPY-001**: While the page is in full-motion mode and the buckets stop's stage is on screen, the buckets stop shall repeat rounds of the copy, each round lasting between 4 and 5 seconds.
- [x] **JOURNEY-BUCKETS-COPY-002**: At the start of each round, the buckets stop shall show all three files in the first bucket and none in the second.
- [x] **JOURNEY-BUCKETS-COPY-003**: During each round, the buckets stop shall move a copy of each file in turn, left to right, starting between 0.35 and 0.55 seconds apart, from the file's place in the first bucket to the same place in the second bucket over an arc whose top is above both buckets' rims, each flight lasting between 1.3 and 1.7 seconds.
- [x] **JOURNEY-BUCKETS-COPY-004**: While a copy is moving, the buckets stop shall keep the original of that file in its place in the first bucket.
- [x] **JOURNEY-BUCKETS-COPY-005**: Once all three copies have landed in a round, the buckets stop shall show all three files in both buckets for between 0.8 and 1.2 seconds, then fade the copies in the second bucket out over between 0.3 and 0.5 seconds before the next round starts.
- [x] **JOURNEY-BUCKETS-COPY-006**: The buckets stop shall ease each copy's flight, so that over the first 5% and the last 5% of the flight's time the copy moves less than a quarter of how far it moves over the middle 5%.
- [x] **JOURNEY-BUCKETS-COPY-007**: While a copy is moving, the buckets stop shall draw it in front of both buckets.
- [x] **JOURNEY-BUCKETS-COPY-008**: When a copy lands in the second bucket, the buckets stop shall squash it slightly and settle it back to its normal shape.
- [x] **JOURNEY-BUCKETS-COPY-009**: When the buckets stop's stage leaves the screen, the buckets stop shall stop the copy, and when the stage comes back on screen it shall start a new round from the beginning.
- [x] **JOURNEY-BUCKETS-COPY-010**: While the page is in full-motion mode, the buckets stop shall keep its picture unchanged by the scroll position while its stage is on screen, apart from where flow places the stage.
- [x] **JOURNEY-BUCKETS-COPY-011**: While a copy is moving, the buckets stop shall lean it forward, its top tipping toward the second bucket, by an angle that is 0 at the start and end of the flight and reaches between 15 and 25 degrees during it.

## The popup control

- [x] **JOURNEY-BUCKETS-POPUP-001**: The buckets stop shall make the pair its popup control, so that activating either bucket opens the buckets stop's popup.
- [x] **JOURNEY-BUCKETS-POPUP-002**: The buckets stop shall show one `highlight` border around the pair, pulsing in full-motion mode and steady otherwise.

## Floating text

- [x] **JOURNEY-BUCKETS-TEXT-001**: The buckets stop shall show, centered below the pair, a title and below it a smaller line, both from the site's content file.
- [x] **JOURNEY-BUCKETS-TEXT-002**: While the buckets stop's stage is on screen, the buckets stop shall show its floating text.

## Modes

- [x] **JOURNEY-BUCKETS-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the buckets stop shall show all three files in both buckets, with no copy moving.
