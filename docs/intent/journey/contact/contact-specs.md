# Contact stop — EARS Specs

Design: `contact-design.md`. "The sign" is the contact stop's construction sign; "the board" is its panel, and "the legs" the two legs below it. "The wire's line" is the horizontal line through the middle of the stage. "The flash" is the sign's stripes brightening and returning once, described in `contact-design.md § The flash`.

## The sign

- [x] **JOURNEY-CONTACT-DRAW-001**: The contact stop shall draw the sign as a `surface` board with rounded corners and an `ink` outline, a band of diagonal stripes in the `signal` and `ink` roles across the board's top, and two `ink` legs below the board.
- [x] **JOURNEY-CONTACT-DRAW-003**: The contact stop shall center the sign horizontally on the screen and the board vertically on the wire's line, each within 2 pixels.
- [x] **JOURNEY-CONTACT-DRAW-004**: While the screen is at least as wide as it is tall, the contact stop shall make the board between 34% and 46% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-005**: While the screen is taller than it is wide, the contact stop shall make the board between 74% and 86% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-006**: The contact stop shall run the wire from the screen's left edge to a point behind the board, with no wire to the right of the board.
- [x] **JOURNEY-CONTACT-DRAW-008**: The contact stop shall draw nothing on its stage but the wire and the sign, with no text outside the sign.

## Words and links

- [x] **JOURNEY-CONTACT-TEXT-001**: The contact stop shall show on the board, below the stripes and centered, a title, below it a smaller line, and below that the LinkedIn and email links side by side, all from the site's content file, each wholly inside the board.
- [x] **JOURNEY-CONTACT-TEXT-002**: The contact stop shall place the links outside the popup control, so that activating a link follows it without opening the popup.

## The flash

- [x] **JOURNEY-CONTACT-PLAY-001**: When the contact stop is reached in full-motion mode, the contact stop shall play the flash once, starting between 0.2 and 0.5 seconds later.
- [x] **JOURNEY-CONTACT-PLAY-004**: When the flash has ended, the contact stop shall report its hold interaction done.

## The popup control

- [x] **JOURNEY-CONTACT-POPUP-001**: The contact stop shall make the sign its popup control, so that activating the sign anywhere but on a link opens the contact stop's popup.
- [x] **JOURNEY-CONTACT-POPUP-002**: The contact stop shall show one `highlight` border around the whole sign, board and legs, pulsing in full-motion mode and steady otherwise.

## Modes

- [x] **JOURNEY-CONTACT-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the contact stop shall show the sign with its words and links and play no flash.
