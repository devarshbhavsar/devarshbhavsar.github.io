# Laptop stop — EARS Specs

Design: `laptop-design.md`. "The device" is the laptop stop's drawn laptop or phone. "Progress" is the laptop stop's progress value from 0 to 1 (`../flow/flow-design.md § Stop kinds`). "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes. "The calendar copy" is the calendar shown on the device's screen.

## The device

- [x] **JOURNEY-LAPTOP-DEVICE-001**: While the screen is at least as wide as it is tall, the laptop stop shall show the device as a laptop.
- [x] **JOURNEY-LAPTOP-DEVICE-002**: While the screen is taller than it is wide, the laptop stop shall show the device as a phone.
- [x] **JOURNEY-LAPTOP-DEVICE-003**: When the screen's shape changes between wider-than-tall and taller-than-wide, the laptop stop shall swap the device to match, without a reload.
- [x] **JOURNEY-LAPTOP-DEVICE-004**: The laptop stop shall draw the device's screen with the same width-to-height ratio as the visitor's screen, within 1 percent.

## The device's screen

- [x] **JOURNEY-LAPTOP-SCREEN-001**: The laptop stop shall show on the device's screen the calendar component, laid out at the visitor's screen size and scaled to the device's screen.
- [x] **JOURNEY-LAPTOP-SCREEN-002**: While JavaScript is running, the calendar copy shall show the same month, today's date and red circle as the calendar stop.
- [x] **JOURNEY-LAPTOP-SCREEN-003**: The laptop stop shall keep the calendar copy, including its "learn more", from responding to the pointer or keyboard, and hidden from screen readers.

## The zoom-out

- [x] **JOURNEY-LAPTOP-ZOOM-001**: While the page is in full-motion mode and progress is 0, the laptop stop shall place the device, hidden, so that its screen covers the visitor's screen exactly, within 2 pixels on each edge.
- [x] **JOURNEY-LAPTOP-ZOOM-007**: While the page is in full-motion mode and progress is above 0, the laptop stop shall show the device in place of the calendar stop.
- [x] **JOURNEY-LAPTOP-ZOOM-002**: While the page is in full-motion mode and progress is between 0 and 0.6, the laptop stop shall scale the device down continuously as progress increases, easing out toward its resting size.
- [x] **JOURNEY-LAPTOP-ZOOM-003**: While progress is at least 0.6, the laptop stop shall show the device still at its resting size: a laptop about half the screen's width, a phone about half the screen's height.
- [x] **JOURNEY-LAPTOP-ZOOM-004**: While progress is below 0.6, the laptop stop shall hide the device's highlight border.
- [x] **JOURNEY-LAPTOP-ZOOM-008**: When progress reaches 0.6 in full-motion mode, the laptop stop shall fade in the device's highlight border over 0.2 to 0.4 seconds.
- [x] **JOURNEY-LAPTOP-ZOOM-009**: While the page is in full-motion mode and progress is above 0, the laptop stop shall scale and move the floating text together with the device, so that the text keeps its resting position relative to the device at every progress value.
- [x] **JOURNEY-LAPTOP-ZOOM-010**: While the page is in full-motion mode and progress is between 0 and 0.6, the laptop stop shall keep the center of the device's screen within 2 pixels of the center of the visitor's screen.
- [x] **JOURNEY-LAPTOP-ZOOM-005**: While the page is in full-motion mode, the laptop stop's progress shall start rising from 0 as soon as the visitor scrolls down from the calendar stop's hold point, without the calendar on screen sliding up or sideways.
- [x] **JOURNEY-LAPTOP-ZOOM-006**: While the page is in full-motion mode and the laptop stop's progress is 0, the calendar stop's "learn more" shall be the element that receives a click at its position.

## The resting layout

- [x] **JOURNEY-LAPTOP-LAYOUT-001**: While progress is at least 0.6, the laptop stop shall show the device's screen centered on the visitor's screen, both horizontally and vertically, within 2 percent of the screen's width and height.
- [x] **JOURNEY-LAPTOP-LAYOUT-002**: While progress is at least 0.6, the laptop stop shall show the floating text below the device, horizontally centered on it within 2 percent of the screen's width, with no part of the text above the device's bottom edge and all of it on screen.

## The wire

- [x] **JOURNEY-LAPTOP-WIRE-001**: While progress is at least 0.6, the laptop stop shall draw the wire starting at the device's right side, level with the middle of the device's screen within 2 pixels, touching the device's outline with no gap, and running straight right to the right edge of the stop.

## Floating text

- [x] **JOURNEY-LAPTOP-TEXT-001**: The laptop stop's floating text shall show the title "Appointment Scheduling App".
- [x] **JOURNEY-LAPTOP-TEXT-002**: The laptop stop's floating text shall show "Dick’s Sporting Goods Internship (2020)" below the title, in a smaller font size than the title.

## Modes

- [x] **JOURNEY-LAPTOP-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the laptop stop shall show the device at its resting size with the floating text and the wire.
