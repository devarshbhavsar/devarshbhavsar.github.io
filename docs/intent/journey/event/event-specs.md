# Event stop — EARS Specs

Design: `event-design.md`. "The dot" is the event stop's red dot. "Progress" is the event stop's progress value from 0 to 1 (`../flow/flow-design.md § Stop kinds`). "The device" is the laptop stop's laptop or phone. "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes.

## The wire

- [x] **JOURNEY-EVENT-WIRE-001**: The event stop shall draw the wire as a vertical line at the horizontal center of the laptop stop's resting device, within 2 pixels.

## The dot

- [x] **JOURNEY-EVENT-DOT-001**: The event stop shall draw a single dot filled in the `accent` role, surrounded by a soft glow in the `accent` role.
- [x] **JOURNEY-EVENT-DOT-002**: While the dot is moving, the event stop shall draw a short tail behind the dot that fades out away from it.
- [x] **JOURNEY-EVENT-DOT-003**: While the dot is paused, the event stop shall draw the dot without a tail.
- [x] **JOURNEY-EVENT-DOT-004**: The event stop shall draw the dot 28 pixels across, with its glow, tail and highlight ring sized in proportion to it.
- [x] **JOURNEY-EVENT-DOT-005**: The event stop shall not draw any part of the dot, its glow or its tail above the top of the wire, so that the dot emerges from the device's bottom edge.
- [x] **JOURNEY-EVENT-DOT-006**: While the page is in full-motion mode and progress rises from 0.7, the event stop shall grow the tail continuously from zero length as progress increases, reaching its full length no sooner than progress 0.75.
- [x] **JOURNEY-EVENT-DOT-007**: While the page is in full-motion mode and progress approaches 0.4, the event stop shall shorten the tail continuously to zero length as progress increases.
- [x] **JOURNEY-EVENT-DOT-008**: While the page is in full-motion mode and progress approaches 1, the event stop shall shorten the tail continuously to zero length as progress increases.

## The dot's journey

- [x] **JOURNEY-EVENT-TRAVEL-001**: While the page is in full-motion mode and progress is 0, the event stop shall show the screen exactly as the laptop stop shows it at its progress 1, with the device within 2 pixels of the same place.
- [x] **JOURNEY-EVENT-TRAVEL-002**: When progress rises above 0 in full-motion mode, the event stop shall show the dot at the top of the wire, at the middle of the device's bottom edge, within 4 pixels.
- [x] **JOURNEY-EVENT-TRAVEL-003**: While the page is in full-motion mode and progress is between 0 and 0.4, the event stop shall move the dot down the wire and the device up the screen continuously as progress increases, bringing the dot to the vertical middle of the screen at progress 0.4.
- [x] **JOURNEY-EVENT-TRAVEL-004**: While progress is between 0.4 and 0.7, the event stop shall show the dot still at the vertical middle of the screen, within 2 percent of the screen's height.
- [x] **JOURNEY-EVENT-TRAVEL-005**: While the page is in full-motion mode and progress is between 0.7 and 1, the event stop shall move the dot down the wire continuously as progress increases, so that at progress 1 the dot's center is 40 pixels below the middle of the chat stop's device's top edge, hidden behind the device.

## The dot as the popup control

- [x] **JOURNEY-EVENT-CONTROL-001**: The event stop shall make the dot its popup control, opening the Philips popup.
- [x] **JOURNEY-EVENT-CONTROL-002**: While the dot is moving, the event stop shall hide the dot's highlight ring.
- [x] **JOURNEY-EVENT-CONTROL-003**: While progress is between 0.4 and 0.7, the event stop shall show the dot's highlight ring around its glow.

## Floating text

- [x] **JOURNEY-EVENT-TEXT-001**: The event stop's floating text shall show the title "Notification System".
- [x] **JOURNEY-EVENT-TEXT-002**: The event stop's floating text shall show "Philips Respironics Internship (2021)" below the title, in a smaller font size than the title.
- [x] **JOURNEY-EVENT-TEXT-003**: While the screen is at least as wide as it is tall, the event stop shall show the floating text to the right of the paused dot.
- [x] **JOURNEY-EVENT-TEXT-004**: While the screen is taller than it is wide, the event stop shall show the floating text below the paused dot.
- [x] **JOURNEY-EVENT-TEXT-005**: While progress is below 0.4 or above 0.7, the event stop shall hide the floating text.
- [x] **JOURNEY-EVENT-TEXT-006**: When progress enters the pause between 0.4 and 0.7 in full-motion mode, the event stop shall fade in the floating text and the dot's highlight ring over 0.2 to 0.4 seconds.

## Modes

- [x] **JOURNEY-EVENT-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the event stop shall show the dot paused on the wire with its glow, its highlight ring and its floating text.
