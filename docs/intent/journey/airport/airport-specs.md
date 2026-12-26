# Airport stop — EARS Specs

Design: `airport-design.md`. "The pass" is the airport stop's boarding pass; "the stub" is its part right of the perforation. "The printing" and "the check-in" are the sequence in `airport-design.md § Printing and check-in`. "The pan" is the view's sideways movement from the machine stop's stage to the airport stop's, and how far it has gone is the fraction of a screen width the airport stage has moved in from the right; "the pan on" is the movement from the airport stop's stage to the contact stop's, measured the same way by the contact stage. "The stage is in place" means the airport stop's stage is within 1 pixel of its place. "The outlet" is the machine stop's outlet; "the input node" is the contact stop's middle input node. "The pass is issued" means the printing has started. "The wire's line" is the horizontal line through the middle of the stage. "The time-zone table" is the table pairing time zones with airports described in `airport-design.md § Where the pass flies from`; "the device's time zone" is the time zone the browser reports for the visitor's device.

## The pass

- [x] **JOURNEY-AIRPORT-PASS-001**: The airport stop shall draw the pass as a `surface` card with an `ink` outline, split by a dashed perforation into a main part and a stub, with a `dark` header band on the main part.
- [x] **JOURNEY-AIRPORT-PASS-002**: The airport stop shall print on the pass the fields Passenger, From, To, Date, Flight and Seat, each a label over a value in the monospace typeface.
- [x] **JOURNEY-AIRPORT-PASS-003**: The airport stop shall print as the Passenger value the visitor's masked name from the visitor interface.
- [x] **JOURNEY-AIRPORT-PASS-004**: While the page is in full-motion or reduced-motion mode, the airport stop shall print as the Date value the journey date from the visitor interface, as the day of the month and the month's three-letter name in capitals.
- [x] **JOURNEY-AIRPORT-PASS-010**: While the page is in the no-script presentation, the airport stop shall print `TODAY` as the Date value.
- [x] **JOURNEY-AIRPORT-PASS-005**: The airport stop shall draw a barcode of vertical `ink` bars on the stub.
- [x] **JOURNEY-AIRPORT-PASS-006**: The airport stop shall center the pass horizontally on the screen and vertically on the wire's line, each within 2 pixels.
- [x] **JOURNEY-AIRPORT-PASS-007**: While the screen is at least as wide as it is tall, the airport stop shall make the pass between 40% and 52% of the screen's width.
- [x] **JOURNEY-AIRPORT-PASS-008**: While the screen is taller than it is wide, the airport stop shall make the pass between 66% and 78% of the screen's width.
- [x] **JOURNEY-AIRPORT-PASS-009**: The airport stop shall run the wire from the screen's left edge to the pass's left side and from its right side to the screen's right edge.

## The route

- [x] **JOURNEY-AIRPORT-ROUTE-001**: While the page is in full-motion or reduced-motion mode and the time-zone table pairs the device's time zone with an airport, the airport stop shall print that airport's code as the From value.
- [x] **JOURNEY-AIRPORT-ROUTE-002**: While the page is in the no-script presentation, or the browser reports no time zone, or the time-zone table holds no airport for the device's time zone, the airport stop shall print `SFO` as the From value.
- [x] **JOURNEY-AIRPORT-ROUTE-003**: The airport stop shall print `JFK` as the To value, except that when the From value is `JFK` it shall print `SFO`.
- [x] **JOURNEY-AIRPORT-ROUTE-004**: The airport stop shall find the From value without asking the visitor for permission and without sending the device's time zone off the page.

## The dot rides in

- [x] **JOURNEY-AIRPORT-ARRIVE-001**: While the page is in full-motion mode and the pan is under way but less than half done, the airport stop shall show the red dot on the wire's line between where the outlet's right edge stood when the pan began and the screen's horizontal middle.
- [x] **JOURNEY-AIRPORT-ARRIVE-002**: While the page is in full-motion mode, the pan is at least half done and not finished, and the pass's left edge is right of the screen's middle by more than 14 pixels, the airport stop shall show the red dot on the wire's line at the screen's horizontal middle, within 3 pixels.
- [x] **JOURNEY-AIRPORT-ARRIVE-003**: The airport stop shall never show any part of the riding-in dot left of the outlet's right edge or right of the pass's left edge.
- [x] **JOURNEY-AIRPORT-ARRIVE-004**: When the visitor scrolls from the airport stop back toward the machine stop, the airport stop shall show the riding-in dot as it shows at each pan value on the way in, whether or not the pass is issued.

## The dot rides on

- [x] **JOURNEY-AIRPORT-LEAVE-001**: While the page is in full-motion mode, the pass is issued, the pan on is under way but less than half done and the input node's left edge is right of the screen's middle by more than 14 pixels, the airport stop shall show the red dot on the wire's line between where the pass's right edge stood when the pan on began and the screen's horizontal middle.
- [x] **JOURNEY-AIRPORT-LEAVE-002**: While the page is in full-motion mode, the pass is issued, the pan on is at least half done and not finished and the input node's left edge is right of the screen's middle by more than 14 pixels, the airport stop shall show the red dot on the wire's line at the screen's horizontal middle, within 3 pixels.
- [x] **JOURNEY-AIRPORT-LEAVE-003**: The airport stop shall never show any part of the riding-on dot left of the pass's right edge or right of the input node's left edge.
- [x] **JOURNEY-AIRPORT-LEAVE-004**: While the pass is not issued, the pan on has not begun, or the input node's left edge is at or left of 14 pixels left of the screen's middle, the airport stop shall not show the riding-on dot.

## Printing and check-in

- [x] **JOURNEY-AIRPORT-PRINT-001**: While the page is in full-motion mode and the pass is not issued, the airport stop shall show the pass with no printed values and no stamp.
- [x] **JOURNEY-AIRPORT-PRINT-002**: When, for the first time in a page load while the page is in full-motion mode, either the riding-in dot's core has wholly passed behind the pass or the stage is in place, the airport stop shall type out the printed values one field after another, a character at a time, between 20 and 50 milliseconds per character, the Passenger value first.
- [x] **JOURNEY-AIRPORT-PRINT-003**: When the printing ends, the airport stop shall pass a beam down the barcode once, then show the lounge stamp.
- [x] **JOURNEY-AIRPORT-PRINT-004**: Once the stamp has shown, the airport stop shall keep the pass fully printed and stamped for the life of the page.

## The popup control

- [x] **JOURNEY-AIRPORT-POPUP-001**: The airport stop shall make the pass its popup control, so that activating it opens the airport stop's popup.
- [x] **JOURNEY-AIRPORT-POPUP-002**: The airport stop shall show one `highlight` border around the pass, pulsing in full-motion mode and steady otherwise.

## Floating text

- [x] **JOURNEY-AIRPORT-TEXT-001**: The airport stop shall show, centered below the pass, a title and below it a smaller line, both from the site's content file.

## Modes

- [x] **JOURNEY-AIRPORT-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the airport stop shall show the pass fully printed with the lounge stamp and no beam.
