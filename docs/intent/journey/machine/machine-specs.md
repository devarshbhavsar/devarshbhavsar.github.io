# Machine stop — EARS Specs

Design: `machine-design.md`. "The machine" is the machine stop's drawn processing machine; "the intake" is the funnel on its left side and "the window" the panel on its front where the name shows. "The pan" is the sideways movement of the view from the lineage stop's stage to the machine stop's, and "how far the pan has gone" runs from 0, with the machine stop's stage one screen to the right of its place, to 1, with it in place. "The stage is in place" means the machine stop's stage is within 1 pixel of its place. "The gathering point" is the lineage stop's (`../lineage/lineage-design.md § The map`). "The scan" is the sequence in `machine-design.md § The scan`. "The wire's line" is the horizontal line through the middle of the stage.

## The machine

- [x] **JOURNEY-MACHINE-DRAW-001**: The machine stop shall draw a machine with a casing, an intake on its left side, an outlet on its right side, a window on its front and a row of three lamps, in the `body`, `shade`, `detail`, `dark`, `screen` and `ink` roles, with no logo or words drawn on it.
- [x] **JOURNEY-MACHINE-DRAW-002**: The machine stop shall center the machine horizontally on the screen and the window vertically on the wire's line, each within 2 pixels.
- [x] **JOURNEY-MACHINE-DRAW-003**: While the screen is at least as wide as it is tall, the machine stop shall make the machine between 38% and 50% of the screen's width.
- [x] **JOURNEY-MACHINE-DRAW-004**: While the screen is taller than it is wide, the machine stop shall make the machine between 66% and 78% of the screen's width.
- [x] **JOURNEY-MACHINE-DRAW-005**: The machine stop shall run the wire from the screen's left edge into the intake and from the outlet to the screen's right edge.

## The dot arrives

- [x] **JOURNEY-MACHINE-ARRIVE-001**: While the page is in full-motion mode, the pan is under way but has gone less than 0.5, the machine stop shall show the red dot on the wire's line between where the gathering point stood when the pan began and the screen's horizontal middle, further from the gathering point, relative to the wire, the further the pan has gone.
- [x] **JOURNEY-MACHINE-ARRIVE-004**: While the page is in full-motion mode, the pan has gone at least 0.5 and the intake's left edge is right of the screen's middle by more than 14 pixels, the machine stop shall show the red dot on the wire's line at the screen's horizontal middle, within 3 pixels, so that the machine, arriving, takes it in at its intake.
- [x] **JOURNEY-MACHINE-ARRIVE-002**: The machine stop shall never show any part of the red dot over the machine.
- [x] **JOURNEY-MACHINE-ARRIVE-003**: When the visitor scrolls from the machine stop back toward the lineage stop, the machine stop shall show the dot as it shows at each pan value on the way in, whether or not the scan has played.

## The scan

- [x] **JOURNEY-MACHINE-SCAN-001**: When, for the first time in a page load while the page is in full-motion mode, either the dot's core has wholly passed behind the machine's intake or the stage is in place, the machine stop shall start the scan.
- [x] **JOURNEY-MACHINE-SCAN-002**: While the page is in full-motion mode and the scan has not started, the machine stop shall show the window empty.
- [x] **JOURNEY-MACHINE-SCAN-003**: While the scan's beam crosses the window, the machine stop shall show the visitor's masked name, from the visitor interface, behind the beam and the visitor's name, from the visitor interface, in `accent` ahead of it.
- [x] **JOURNEY-MACHINE-SCAN-004**: The machine stop shall move the beam across the window from left to right over between 1.3 and 1.9 seconds.
- [x] **JOURNEY-MACHINE-SCAN-005**: When the beam has left the window, the machine stop shall show only the masked name in the window, in `ink`, for the life of the page.
- [x] **JOURNEY-MACHINE-SCAN-006**: When the scan starts, the machine stop shall light the three lamps in `accent` one after another from left to right before the beam moves.

## The popup control

- [x] **JOURNEY-MACHINE-POPUP-001**: The machine stop shall make the machine its popup control, so that activating it opens the machine stop's popup.
- [x] **JOURNEY-MACHINE-POPUP-002**: The machine stop shall show one `highlight` border around the machine, pulsing in full-motion mode and steady otherwise.

## Floating text

- [x] **JOURNEY-MACHINE-TEXT-001**: The machine stop shall show, centered below the machine, a title and below it a smaller line, both from the site's content file.

## Modes

- [x] **JOURNEY-MACHINE-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the machine stop shall show the masked name in the window in `ink`, with no beam and no dot.
