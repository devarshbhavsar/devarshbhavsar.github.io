# Visual Design — EARS Specs

Design: `visual-design-design.md`. "Color roles" are the named colors in `visual-design-design.md § Color roles`. "Popup control" is what opens a stop's popup: the stop's main object, or on the chat stop the ⓘ badge in the chat on the device's screen (`../journey/journey-design.md § Each stop's main object`). "Cartoon objects" are the drawn objects of every stop after the calendar stop, including the wire.

## The screen

- [x] **VISUAL-SCREEN-001**: Where the browser's page scrollbar takes room beside the page, the site shall size and center each stop's objects, text and wire against the width beside the scrollbar.

## Color roles

- [x] **VISUAL-COLOR-001**: The site shall define every color role (`background`, `ink`, `ink-muted`, `body`, `detail`, `shade`, `dark`, `screen`, `accent`, `highlight`, `signal`, `cone`, `backdrop`, `chrome`, `surface`, `rule`, `teal`, `teal-tint`, `violet`) once, in a single tokens file, with the light values given in the design.
- [x] **VISUAL-COLOR-002**: Every stop, drawing and component shall take its colors only from the color roles, with no color value written anywhere outside the tokens file.
- [x] **VISUAL-COLOR-003**: The site shall use the `accent` role only on the calendar stop's circles around today's date (in the grid and in the sidebar's month view), the red dot, the visitor's data in transit (the buckets stop's files, the lineage stop's rings, and the machine stop's unmasked name and lamps), and the chat stop's flash around its name field and "Continue as Guest" button.
- [x] **VISUAL-COLOR-004**: The site shall use the `highlight` role only on the border marking a popup control, the outline around the calendar stop's "learn more", and the keyboard focus ring of every focusable element other than the chat stop's name field.
- [x] **VISUAL-COLOR-005**: The site shall use the `signal` role only on the construction sign.
- [x] **VISUAL-COLOR-007**: The site shall use the `cone` role only on the contact stop's traffic cones.
- [x] **VISUAL-COLOR-006**: The site shall use the `violet` role only in the calendar app, and the `teal` and `teal-tint` roles only in the calendar app and the chat stop's chat app.

## Cartoon objects

- [x] **VISUAL-DRAW-001**: The site shall draw every cartoon object other than the red dot (the event stop's notification, the answer carried from the chat to the buckets, and the lineage stop's alert) as an inline SVG whose fills and strokes use color roles.
- [x] **VISUAL-DRAW-002**: Cartoon objects other than the red dot (the event stop's notification, the answer carried from the chat to the buckets, and the lineage stop's alert) shall use flat fills only, with no gradients, patterns, filters or drop shadows.
- [x] **VISUAL-DRAW-003**: While the page is in full-motion mode, the site shall draw the wire as a single line in the `ink` role that connects each stop's main object to the next stop's main object, from the laptop stop to the contact stop.
- [x] **VISUAL-DRAW-004**: The site shall draw the wire 6 pixels wide.
- [x] **VISUAL-DRAW-005**: While the page is in reduced-motion mode or the no-script presentation, the site shall draw the wire in the `ink` role across each stop after the calendar stop, through the stop's main object, from the stop's left edge, or at the laptop stop from its main object, to its right edge, or at the contact stop to its main object.

## Clickable popup controls

- [x] **VISUAL-CLICK-001**: The site shall mark each popup control with a marker in the `highlight` role around its outline: the pulsing ring in full-motion mode, a steady border otherwise.
- [x] **VISUAL-CLICK-004**: While the page is in full-motion mode, the site shall mark each shown popup control and the calendar's "learn more" with a ring in the `highlight` role that repeatedly grows outward from nothing and fades out, with no steady border.
- [x] **VISUAL-CLICK-005**: While the page is not in full-motion mode, the site shall mark each popup control with a steady border in the `highlight` role, with no pulsing ring.
- [x] **VISUAL-CLICK-006**: The site shall start each popup control's marker, and the one around the calendar's "learn more", at least 8 pixels outside the control's edge.
- [x] **VISUAL-CLICK-007**: The site shall start the marker of the laptop stop's device and of the airport stop's pass at least 20 pixels outside the object.
- [x] **VISUAL-CLICK-008**: The site shall place each stop's floating text at least 8 pixels below the furthest reach of its popup control's pulsing ring.

## Floating text

- [x] **VISUAL-TEXT-001**: The site shall place each stop's floating text, at every stop but the contact stop, below its main object without overlapping the main object, at every viewport width from 320 to 1920 pixels.

## Popups

- [x] **VISUAL-POPUP-001**: While a popup is open, the site shall show it as a card centered on the screen, filled with the `background` role and outlined in the `ink` role.
- [x] **VISUAL-POPUP-002**: While a popup is open, the site shall dim the rest of the page with the `backdrop` role.
- [x] **VISUAL-POPUP-003**: The site shall show a visible close control in the top corner of every popup card.
- [x] **VISUAL-POPUP-004**: The site shall show a popup's title and summary in the `ink` role, its "Built with" label bold in `ink`, and the "Built with" entries in the `ink-muted` role.

## Typography

- [x] **VISUAL-TYPE-001**: The site shall set floating text, popups, the calendar app and the chat in Figtree.
- [x] **VISUAL-TYPE-002**: The site shall set the masked name, file names and the boarding pass's printed fields in JetBrains Mono.
- [x] **VISUAL-TYPE-003**: The site shall serve its fonts from its own origin, making no request to a font service.
