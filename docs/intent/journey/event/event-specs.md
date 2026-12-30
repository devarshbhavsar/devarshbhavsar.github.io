# Event stop — EARS Specs

Design: `event-design.md`. "The dot" is the event stop's red dot. "Progress" is the event stop's progress value from 0 to 1 (`../flow/flow-design.md § Stop kinds`); past the end of the stop's stretch it stays 1. "The device" is the laptop stop's laptop or phone. In full-motion mode the dot "moves" while it travels along the wire, at progress 0 to 0.25 and 0.5 to 1, and is "paused" between 0.25 and 0.5; its place on the screen stays the same throughout. "Steering the view" is defined in `../flow/flow-design.md § The sideways camera`. "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes.

## The wire

- [x] **JOURNEY-EVENT-WIRE-001**: The event stop shall draw the wire as a horizontal line level with the middle of the laptop stop's resting device's screen, within 2 pixels.

## The dot

- [x] **JOURNEY-EVENT-DOT-001**: The event stop shall draw a single dot filled in the `accent` role, surrounded by a soft glow in the `accent` role.
- [x] **JOURNEY-EVENT-DOT-002**: While the dot is moving, the event stop shall draw a short tail behind the dot that fades out away from it.
- [x] **JOURNEY-EVENT-DOT-003**: While the dot is paused, the event stop shall draw the dot without a tail.
- [x] **JOURNEY-EVENT-DOT-004**: The event stop shall draw the dot 28 pixels across, with its glow, tail and highlight ring sized in proportion to it.
- [x] **JOURNEY-EVENT-DOT-005**: The event stop shall draw the dot, its glow and its tail behind the laptop stop's device, so that no part of them shows over the device.
- [x] **JOURNEY-EVENT-DOT-006**: While the page is in full-motion mode and progress rises from 0.5, the event stop shall grow the tail continuously from zero length as progress increases, reaching its full length no sooner than progress 0.55.
- [x] **JOURNEY-EVENT-DOT-007**: While the page is in full-motion mode and progress approaches 0.25, the event stop shall shorten the tail continuously to zero length as progress increases.
- [x] **JOURNEY-EVENT-DOT-008**: While the page is in full-motion mode and progress approaches 1, the event stop shall shorten the tail continuously to zero length as progress increases.

## The dot's journey

- [x] **JOURNEY-EVENT-TRAVEL-001**: While the page is in full-motion mode and progress is 0, the event stop shall show the screen exactly as the laptop stop shows it at its progress 1, with the device within 2 pixels of the same place.
- [x] **JOURNEY-EVENT-TRAVEL-002**: While the page is in full-motion mode and progress is between 0 and 1, the event stop shall keep the dot's center at the horizontal middle of the screen and on the wire, within 2 pixels.
- [x] **JOURNEY-EVENT-TRAVEL-003**: While the page is in full-motion mode and progress is between 0 and 0.25, the event stop shall steer the view right continuously as progress increases, from the laptop stop's screen at progress 0 to the event stop's own screen at progress 0.25, so that the device moves left across the screen and out of view.
- [x] **JOURNEY-EVENT-TRAVEL-004**: While the page is in full-motion mode and progress is between 0.25 and 0.5, the event stop shall hold the view still on its own screen, with every stage that is on screen unmoved within 1 pixel.
- [x] **JOURNEY-EVENT-TRAVEL-005**: While the page is in full-motion mode and progress is between 0.5 and 1, the event stop shall steer the view right continuously as progress increases, from its own screen at progress 0.5 to the chat stop's screen at progress 1, so that the chat stop's device comes in from the right and the dot is hidden behind it at progress 1.
- [x] **JOURNEY-EVENT-TRAVEL-006**: While the page is in full-motion mode and progress is between 0 and 1, the event stop shall never steer the view left as progress increases.
- [x] **JOURNEY-EVENT-TRAVEL-007**: While the page is in full-motion mode, the event stop shall ease the view into and out of each of its two legs (progress 0 to 0.25 and 0.5 to 1), so that over the first 0.01 and the last 0.01 of progress in each leg the view moves less than a quarter of how far it moves over the leg's middle 0.01.
- [x] **JOURNEY-EVENT-TRAVEL-008**: While the page is in full-motion mode and progress is 1, the event stop shall show no part of the dot, its glow or its tail.
- [x] **JOURNEY-EVENT-TRAVEL-008**: While the page is in full-motion mode and progress is between 0.5 and 1, the event stop shall show the dot whenever its center is left of the chat stop's device's left side.
- [x] **JOURNEY-EVENT-TRAVEL-009**: While the page is in full-motion mode and progress is between 0 and 0.25, the event stop shall show the dot whenever its center is right of the laptop stop's device's right side.

## The dot as the popup control

- [x] **JOURNEY-EVENT-CONTROL-001**: The event stop shall make the dot its popup control, opening the Philips popup.
- [x] **JOURNEY-EVENT-CONTROL-002**: While the dot is moving, the event stop shall hide the dot's highlight ring.
- [x] **JOURNEY-EVENT-CONTROL-003**: While progress is between 0.25 and 0.5, the event stop shall show the dot's highlight ring around its glow.

## Floating text

- [x] **JOURNEY-EVENT-TEXT-001**: The event stop's floating text shall show the title "Notification System".
- [x] **JOURNEY-EVENT-TEXT-002**: The event stop's floating text shall show "Philips Respironics Internship (2021)" below the title, in a smaller font size than the title.
- [x] **JOURNEY-EVENT-TEXT-003**: The event stop shall show the floating text below the paused dot, horizontally centered on it within 2 percent of the screen's width, with no part of the text overlapping the dot's highlight ring and all of it on screen.
- [x] **JOURNEY-EVENT-TEXT-005**: While progress is below 0.25 or above 0.5, the event stop shall hide the floating text.
- [x] **JOURNEY-EVENT-TEXT-006**: When progress enters the pause between 0.25 and 0.5 in full-motion mode, the event stop shall fade in the floating text and the dot's highlight ring over 0.2 to 0.4 seconds.

## Modes

- [x] **JOURNEY-EVENT-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the event stop shall show the dot paused on the wire with its glow, its highlight ring and its floating text.
