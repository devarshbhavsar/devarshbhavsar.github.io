# Contact stop — EARS Specs

Design: `contact-design.md`. "The sign" is the contact stop's construction barricade with its cones and its small sign; "the small sign" is the "UNDER construction" plate fixed slanted on the barricade's upper right; "the posts" are its two upright posts, "the left post" the one nearer the screen's left edge, "the rails" its two striped planks and "the board" the yellow plate in front of them. "The wire's line" is the horizontal line through the middle of the stage. "The flash" is the rails' stripes brightening and returning once, described in `contact-design.md § The flash`.

## The sign

- [x] **JOURNEY-CONTACT-DRAW-001**: The contact stop shall draw the sign as one inline drawing: two upright `shade` posts outlined in `ink`, each on a `dark` foot; in front of the posts, two horizontal rails, each striped with diagonal bands in the `signal` and `ink` roles, outlined in `ink` and reaching past both posts, one above the wire's line and one below it; and in front of the rails a `signal` board with rounded corners, an `ink` outline and a `shade` bolt near each corner, centered between the posts and overlapping both rails.
- [x] **JOURNEY-CONTACT-DRAW-011**: The contact stop shall draw two traffic cones in front of the sign's lower right, one standing and one lying on its side, each filled `cone` with two `surface` bands and an `ink` outline, their lowest points below the lower rail.
- [x] **JOURNEY-CONTACT-DRAW-012**: The contact stop shall draw, as part of the sign's drawing, the small sign: a `signal` plate with an `ink` outline, tilted between 4 and 15 degrees, fixed over the right end of the upper rail with a `shade` bolt near each top corner, a band of diagonal `signal` and `ink` stripes along its top and its bottom, a crossed hammer and wrench in `ink` at its left, and to their right the word "UNDER" in heavy capitals above the word "construction" in a smaller lowercase, both in `ink`, its right edge right of the right post and its center above the board's top edge.
- [x] **JOURNEY-CONTACT-DRAW-009**: The contact stop shall leave a gap between the rails, centered on the wire's line within 2 pixels and taller than the wire.
- [x] **JOURNEY-CONTACT-DRAW-003**: The contact stop shall center the sign horizontally on the screen, within 2 pixels.
- [x] **JOURNEY-CONTACT-DRAW-004**: While the screen is at least as wide as it is tall, the contact stop shall make the sign between 28% and 40% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-005**: While the screen is taller than it is wide, the contact stop shall make the sign between 80% and 92% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-010**: The contact stop shall keep the whole sign inside the screen's width, at every viewport width from 320 to 1920 pixels.
- [x] **JOURNEY-CONTACT-DRAW-006**: The contact stop shall run the wire from the screen's left edge to a point behind the board, with no wire to the right of the board.
- [x] **JOURNEY-CONTACT-DRAW-008**: The contact stop shall draw nothing on its stage but the wire and the sign, with no text outside the sign.

## Words and links

- [x] **JOURNEY-CONTACT-TEXT-001**: The contact stop shall show on the board, centered, a title, below it a smaller line inviting the visitor to get in touch, and below that the LinkedIn and email links side by side, all from the site's content file, each wholly inside the board.
- [x] **JOURNEY-CONTACT-TEXT-003**: The contact stop shall have no popup and no popup control, so that the LinkedIn and email links are its only controls and activating the sign anywhere else does nothing.

## The flash

- [x] **JOURNEY-CONTACT-PLAY-001**: When the contact stop is reached in full-motion mode, the contact stop shall play the flash once, starting between 0.2 and 0.5 seconds later.
- [x] **JOURNEY-CONTACT-PLAY-004**: When the flash has ended, the contact stop shall report its hold interaction done.

## Modes

- [x] **JOURNEY-CONTACT-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the contact stop shall show the sign with its words and links and play no flash.
