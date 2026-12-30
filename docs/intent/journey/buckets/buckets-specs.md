# Buckets stop — EARS Specs

Design: `buckets-design.md`. "The buckets" are the buckets stop's two drawn buckets; "the first bucket" is the left one and "the second bucket" the right one. "The pair" is the two buckets together. "The files" are the three drawn files; "a copy" is a file drawn leaving the first bucket for the second. "A round" is one pass of the copy described in `buckets-design.md § The copy`. "The wire's line" is the horizontal line level with the middle of the laptop stop's resting device's screen (`../laptop/laptop-design.md § Floating text and the wire`). "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes.

## The picture

- [x] **JOURNEY-BUCKETS-DRAW-001**: The buckets stop shall draw two buckets of the same drawing side by side, each a pail with an open rim, walls tapering to a narrower bottom, and a handle pivoting on a stud on its front whose arm reaches out past the bucket's right wall, in the `body`, `shade`, `dark` and `ink` roles, with no text or logo on them.
- [x] **JOURNEY-BUCKETS-DRAW-002**: The buckets stop shall center what the pair draws, from the first bucket's left side to the far end of the second bucket's handle, horizontally on the screen, within 2 pixels.
- [x] **JOURNEY-BUCKETS-DRAW-003**: The buckets stop shall center each bucket vertically on the wire's line, within 2 pixels.
- [x] **JOURNEY-BUCKETS-DRAW-004**: While the screen is at least as wide as it is tall, the buckets stop shall make the pair between 45% and 55% of the screen's width.
- [x] **JOURNEY-BUCKETS-DRAW-005**: While the screen is taller than it is wide, the buckets stop shall make the pair between 65% and 75% of the screen's width.
- [x] **JOURNEY-BUCKETS-DRAW-006**: The buckets stop shall draw each bucket's body, from the top of its rim to the bottom of its base and not counting the handle, between 0.9 and 1.1 times as tall as it is wide.
- [x] **JOURNEY-BUCKETS-DRAW-007**: The buckets stop shall leave a gap between the two buckets of between 1.25 and 1.75 times a bucket's width.

## The wire

- [x] **JOURNEY-BUCKETS-WIRE-001**: While the page is in full-motion or reduced-motion mode, the buckets stop shall draw the wire on the wire's line from the stage's left edge to the middle of the first bucket's left side, and from the middle of the second bucket's right side to the stage's right edge, within 2 pixels.
- [x] **JOURNEY-BUCKETS-WIRE-003**: The buckets stop shall draw no wire between the first bucket's right side and the second bucket's left side.
- [x] **JOURNEY-BUCKETS-WIRE-002**: While the page is in full-motion mode, the buckets stop shall draw its wire at the same height and width as the chat stop's wire, so that where the two stages meet the wire has no jog or gap.

## The files

- [x] **JOURNEY-BUCKETS-FILE-001**: The buckets stop shall draw each file as a sheet with a folded corner, filled in the `surface` role with an `ink` outline, carrying three short horizontal strokes standing for lines of text, the top stroke in the `accent` role and the other two in the `ink-muted` role, and no text.
- [x] **JOURNEY-BUCKETS-FILE-002**: The buckets stop shall draw three files in the first bucket.
- [x] **JOURNEY-BUCKETS-FILE-003**: While a file stands in a bucket, the buckets stop shall show its top stroke fully above that bucket's rim and hide the file's lower part behind the bucket's front.

## The visitor's data arrives

"The dot" is the red dot as `../../visual-design/visual-design-design.md § The red dot` describes it: an `accent` dot 28 pixels across with a soft `accent` glow, and a fading `accent` tail behind it while it moves. "The pan" is the view's move from the chat stop's screen to the buckets stop's screen; "how far the pan has gone" is 0 with the chat stop's stage filling the screen and 1 with the buckets stop's stage filling it. "The chat device" is the chat stop's device (`../chat/chat-design.md § The device`).

- [x] **JOURNEY-BUCKETS-ARRIVE-001**: While the page is in full-motion mode, the visitor has answered the chat and the pan has gone less than 0.5, the buckets stop shall draw the dot centered on the wire's line, within 2 pixels, between where the chat device's right side stood when the pan began and the screen's horizontal middle, further from the device's side, relative to the wire, the further the pan has gone.
- [x] **JOURNEY-BUCKETS-ARRIVE-007**: While the page is in full-motion mode, the visitor has answered the chat, the pan has gone at least 0.5 and the first bucket's left side is right of the screen's middle by more than 14 pixels, the buckets stop shall draw the dot centered on the wire's line, within 2 pixels, at the screen's horizontal middle, within 3 pixels, so that the first bucket, arriving, passes in front of it.
- [x] **JOURNEY-BUCKETS-ARRIVE-002**: While the dot is drawn, the buckets stop shall show none of the dot, its glow or its tail over the chat device or over the first bucket.
- [x] **JOURNEY-BUCKETS-ARRIVE-003**: While the visitor has not answered the chat, the buckets stop shall draw no dot.
- [x] **JOURNEY-BUCKETS-ARRIVE-004**: While the page is in full-motion mode and the visitor's data has not yet arrived in the first bucket, the buckets stop shall show no files in either bucket.
- [x] **JOURNEY-BUCKETS-ARRIVE-005**: When, for the first time in a page load while the page is in full-motion mode, either the dot's core has wholly passed behind the first bucket or the pan reaches 1, the buckets stop shall mark the visitor's data as arrived and raise the three files into their places in the first bucket from inside it, one after another, left to right, all standing within 1 second.
- [x] **JOURNEY-BUCKETS-ARRIVE-006**: Once the visitor's data has arrived in the first bucket, the buckets stop shall keep the three files in the first bucket for the rest of the page load, whatever the scroll position, while still drawing the dot as ARRIVE-001 and ARRIVE-007 say at every pan value, in either direction.

## The copy

- [x] **JOURNEY-BUCKETS-COPY-001**: While the page is in full-motion mode, the visitor's data has arrived in the first bucket, the three files stand in it and the buckets stop's stage is on screen, the buckets stop shall repeat rounds of the copy, each round lasting between 2.5 and 3.5 seconds.
- [x] **JOURNEY-BUCKETS-COPY-002**: When the copy first starts after the page loads, the buckets stop shall show all three files in the first bucket and none in the second.
- [x] **JOURNEY-BUCKETS-COPY-003**: During each round, the buckets stop shall move a copy of each file in turn, left to right, starting between 0.35 and 0.55 seconds apart, from the file's place in the first bucket to the same place in the second bucket over an arc whose top is above both buckets' rims, each flight lasting between 1.3 and 1.7 seconds.
- [x] **JOURNEY-BUCKETS-COPY-004**: While a copy is moving, the buckets stop shall keep the original of that file in its place in the first bucket.
- [x] **JOURNEY-BUCKETS-COPY-005**: Once a copy has landed in the second bucket, the buckets stop shall keep that file shown, fully opaque, in its place in the second bucket for as long as the page is open, including across later rounds and after the stage leaves and comes back on screen.
- [x] **JOURNEY-BUCKETS-COPY-006**: The buckets stop shall ease each copy's flight, so that over the first 5% and the last 5% of the flight's time the copy moves less than a quarter of how far it moves over the middle 5%.
- [x] **JOURNEY-BUCKETS-COPY-007**: While a copy is moving, the buckets stop shall draw it in front of both buckets.
- [x] **JOURNEY-BUCKETS-COPY-008**: When a copy lands in the second bucket, the buckets stop shall squash it slightly and settle it back to its normal shape.
- [x] **JOURNEY-BUCKETS-COPY-009**: When the buckets stop's stage leaves the screen, the buckets stop shall stop the copy, and when the stage comes back on screen it shall start a new round from the beginning.
- [x] **JOURNEY-BUCKETS-COPY-010**: While the page is in full-motion mode, the buckets stop shall keep its picture unchanged by the scroll position while its stage is on screen, apart from where flow places the stage.
- [x] **JOURNEY-BUCKETS-COPY-011**: While a copy is moving, the buckets stop shall lean it forward, its top tipping toward the second bucket, by an angle that is 0 at the start and end of the flight and reaches between 15 and 25 degrees during it.

## The popup control

- [x] **JOURNEY-BUCKETS-POPUP-001**: The buckets stop shall make the pair its popup control, so that activating either bucket opens the buckets stop's popup.
- [x] **JOURNEY-BUCKETS-POPUP-002**: The buckets stop shall show one `highlight` border around the pair, pulsing in full-motion mode and steady otherwise.
- [x] **JOURNEY-BUCKETS-POPUP-003**: The buckets stop shall keep the inner edge of the pair's `highlight` border clear of both buckets, their handles and their standing files by between 10% and 20% of one bucket's drawn width on every side, the gaps on the four sides differing by no more than 3% of that width.
- [x] **JOURNEY-BUCKETS-POPUP-004**: The buckets stop shall center the pair's `highlight` border horizontally on the screen, within 2 pixels.

## Floating text

- [x] **JOURNEY-BUCKETS-TEXT-001**: The buckets stop shall show, centered below the pair, a title and below it a smaller line, both from the site's content file.
- [x] **JOURNEY-BUCKETS-TEXT-002**: While the buckets stop's stage is on screen, the buckets stop shall show its floating text.

## Modes

- [x] **JOURNEY-BUCKETS-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the buckets stop shall show all three files in both buckets, with no copy moving and no dot.
