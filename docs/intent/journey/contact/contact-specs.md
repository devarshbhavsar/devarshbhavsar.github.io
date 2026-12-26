# Contact stop — EARS Specs

Design: `contact-design.md`. "The sign" is the contact stop's construction barricade; "the rails" are its two striped planks and "the board" the yellow plate in front of them. "The wire's line" is the horizontal line through the middle of the stage. "The flash" is the rails' stripes brightening and returning once, described in `contact-design.md § The flash`.

## The sign

- [x] **JOURNEY-CONTACT-DRAW-001**: The contact stop shall draw the sign as two horizontal rails, each striped with diagonal bands in the `signal` and `ink` roles and outlined in `ink`, one above the wire's line and one below it, and in front of them a `signal` board with rounded corners, an `ink` outline and a `shade` bolt near each corner, overlapping both rails, with each rail reaching past the board on both sides.
- [x] **JOURNEY-CONTACT-DRAW-009**: The contact stop shall leave a gap between the rails, centered on the wire's line within 2 pixels and taller than the wire, and draw no posts, legs or anything else below the lower rail.
- [x] **JOURNEY-CONTACT-DRAW-003**: The contact stop shall center the sign horizontally on the screen and the board vertically on the wire's line, each within 2 pixels.
- [x] **JOURNEY-CONTACT-DRAW-004**: While the screen is at least as wide as it is tall, the contact stop shall make the board between 30% and 42% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-005**: While the screen is taller than it is wide, the contact stop shall make the board between 64% and 76% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-010**: The contact stop shall keep the whole sign and the popup control's border inside the screen's width, at every viewport width from 320 to 1920 pixels.
- [x] **JOURNEY-CONTACT-DRAW-006**: The contact stop shall run the wire from the screen's left edge to a point behind the board, with no wire to the right of the board.
- [x] **JOURNEY-CONTACT-DRAW-008**: The contact stop shall draw nothing on its stage but the wire and the sign, with no text outside the sign.

## Words and links

- [x] **JOURNEY-CONTACT-TEXT-001**: The contact stop shall show on the board, centered, a title, below it a smaller line, and below that the LinkedIn and email links side by side, all from the site's content file, each wholly inside the board.
- [x] **JOURNEY-CONTACT-TEXT-002**: The contact stop shall place the links outside the popup control, so that activating a link follows it without opening the popup.

## The flash

- [x] **JOURNEY-CONTACT-PLAY-001**: When the contact stop is reached in full-motion mode, the contact stop shall play the flash once, starting between 0.2 and 0.5 seconds later.
- [x] **JOURNEY-CONTACT-PLAY-004**: When the flash has ended, the contact stop shall report its hold interaction done.

## The popup control

- [x] **JOURNEY-CONTACT-POPUP-001**: The contact stop shall make the sign its popup control, so that activating the sign anywhere but on a link opens the contact stop's popup.
- [x] **JOURNEY-CONTACT-POPUP-002**: The contact stop shall show one `highlight` border around the whole sign, rails and board, pulsing in full-motion mode and steady otherwise.

## Modes

- [x] **JOURNEY-CONTACT-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the contact stop shall show the sign with its words and links and play no flash.
