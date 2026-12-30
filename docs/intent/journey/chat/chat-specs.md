# Chat stop — EARS Specs

Design: `chat-design.md`. "The device" is the chat stop's drawn laptop or phone. "The wire's line" is the horizontal line level with the middle of the laptop stop's resting device's screen, across the middle of the screen (`../laptop/laptop-design.md § Floating text and the wire`). "The question" is the agent's "What's your name?" bubble. "The pan" is the continuous scroll from the event stop's pause into the chat stop (`chat-design.md § The pan into the chat`). "Reaching the hold point" is flow starting the chat stop's interaction (`../flow/flow-design.md § Stop kinds`). "The visitor interface" is `../visitor/visitor-design.md`. "The visible part of the screen" is the part of the screen not covered by an on-screen keyboard (the browser's visual viewport); "the keyboard is open" means the visible part of the screen is shorter than the screen. "Full-motion mode", "reduced-motion mode" and "no-script mode" are the presentation modes in `../flow/flow-design.md § Presentation modes`.

## The device

- [x] **JOURNEY-CHAT-DEVICE-001**: While the screen is at least as wide as it is tall, the chat stop shall show the device as a laptop.
- [x] **JOURNEY-CHAT-DEVICE-002**: While the screen is taller than it is wide, the chat stop shall show the device as a phone.
- [x] **JOURNEY-CHAT-DEVICE-003**: When the screen's shape changes between wider-than-tall and taller-than-wide, the chat stop shall swap the device to match, without a reload.
- [x] **JOURNEY-CHAT-DEVICE-004**: The chat stop shall draw the device's frame in the `dark` color role.
- [x] **JOURNEY-CHAT-DEVICE-005**: While the device is a laptop, the chat stop shall show it between 55% and 65% of the screen's width.
- [x] **JOURNEY-CHAT-DEVICE-006**: While the device is a phone, the chat stop shall show it between 65% and 75% of the screen's height.
- [x] **JOURNEY-CHAT-DEVICE-007**: While the page is in full-motion or reduced-motion mode, the chat stop shall place the middle of the device's screen within 2 pixels of the wire's line, with the device's screen horizontally centered on the visitor's screen within 2 percent of the screen's width.

## The wire

- [x] **JOURNEY-CHAT-WIRE-001**: The chat stop shall draw the wire along the wire's line from the left edge of the stop to the device's left side, touching the device's outline with no gap.
- [x] **JOURNEY-CHAT-WIRE-003**: While the page is in full-motion or reduced-motion mode, the chat stop shall draw its wire at the same height and width as the event stop's wire, within 1 pixel, so that where the event stop ends and the chat stop begins the wire shows no jog and no gap.
- [x] **JOURNEY-CHAT-WIRE-002**: The chat stop shall draw the wire along the wire's line from the device's right side to the right edge of the stop, touching the device's outline with no gap.

## The conversation

- [x] **JOURNEY-CHAT-CONVO-001**: While the page is in full-motion or reduced-motion mode, the chat stop shall show on the device's screen a chat window with a "Live chat" header, a message field labelled "Your name" for screen readers, a Send button, and a "Continue as Guest" button.
- [x] **JOURNEY-CHAT-CONVO-012**: While the page is in full-motion or reduced-motion mode, the chat stop shall show the chat window's header, bubbles, message field, Send button and "Continue as Guest" button entirely within the device's screen.
- [x] **JOURNEY-CHAT-CONVO-002**: The chat stop shall show the message field's text at no less than 16 pixels.
- [x] **JOURNEY-CHAT-CONVO-003**: When the visitor activates Send or presses Enter in the message field, the chat stop shall submit the field's text as the visitor's name through the visitor interface.
- [x] **JOURNEY-CHAT-CONVO-004**: When a submitted name is not accepted, the chat stop shall add the submitted text, trimmed of surrounding spaces, as the visitor's bubble unless it is blank, followed by an agent bubble giving the reason the visitor interface reports.
- [x] **JOURNEY-CHAT-CONVO-005**: When a submitted name is not accepted, the chat stop shall keep the submitted text in the message field and keep keyboard focus in it.
- [x] **JOURNEY-CHAT-CONVO-006**: When a submitted name is accepted, the chat stop shall add the accepted name as the visitor's bubble, followed by the agent bubble "Nice to meet you, {name}!" with the accepted name.
- [x] **JOURNEY-CHAT-CONVO-007**: When the visitor activates "Continue as Guest", the chat stop shall choose Guest through the visitor interface and add "Guest" as the visitor's bubble, followed by the agent bubble "Nice to meet you, Guest!".
- [x] **JOURNEY-CHAT-CONVO-008**: When the chat stop adds the agent bubble after an accepted name or Guest, the chat stop shall report its interaction completed to flow between 0.4 and 0.6 seconds later.
- [x] **JOURNEY-CHAT-CONVO-009**: When the chat stop adds a bubble, the chat stop shall announce the bubble's text to screen readers.
- [x] **JOURNEY-CHAT-CONVO-010**: When the chat stop adds a bubble, the chat stop shall scroll the chat window so the newest bubble is fully in view.
- [x] **JOURNEY-CHAT-CONVO-011**: When the visitor returns to the chat stop after the chat gate is completed, the chat stop shall show the finished conversation, without the message field or either button.
- [x] **JOURNEY-CHAT-CONVO-014**: When flow tells the chat stop that the visitor tried to continue and the newest bubble is not the agent's "Tell me your name or continue as Guest to keep going." bubble, the chat stop shall add that agent bubble.
- [x] **JOURNEY-CHAT-CONVO-015**: When flow tells the chat stop that the visitor tried to continue and the newest bubble is already that agent bubble, the chat stop shall replay its pop-in on that bubble without adding another.
- [x] **JOURNEY-CHAT-CONVO-016**: When flow tells the chat stop that the visitor tried to continue before the question has appeared, the chat stop shall show the question first.
- [x] **JOURNEY-CHAT-CONVO-017**: When flow tells the chat stop that the visitor tried to continue before answering, the chat stop shall pulse a ring in the `accent` role around the message field and the "Continue as Guest" button, each ring growing outward from a little clear of its control and fading, twice, and gone completely within 2 seconds, starting over on each further try.
- [x] **JOURNEY-CHAT-CONVO-013**: When a submitted name is accepted or the visitor activates "Continue as Guest", the chat stop shall remove the message field, the Send button and the "Continue as Guest" button, and move keyboard focus to the conversation.

## The pan

- [x] **JOURNEY-CHAT-ARRIVE-007**: While the page is in full-motion mode, the chat stop's stretch shall begin on the event stop's last screen, so that the device comes in continuously from the right into its resting position as the scroll position moves from the end of the event stop's pause to the chat stop's hold point.
- [x] **JOURNEY-CHAT-ARRIVE-008**: While the page is in full-motion mode, the chat stop shall draw the device in front of the event stop's dot, tail and wire.
- [x] **JOURNEY-CHAT-ARRIVE-002**: When the chat stop first comes to rest at its hold point in a page load in full-motion mode, the chat stop shall show the question.
- [x] **JOURNEY-CHAT-ARRIVE-003**: While the page is in full-motion mode and the chat stop has not yet come to rest at its hold point in this page load, the chat stop shall not show the question.
- [x] **JOURNEY-CHAT-ARRIVE-004**: If the visitor submits a name or activates "Continue as Guest" before the question has appeared, then the chat stop shall show the question at once, before any bubble the visitor's action adds.
- [x] **JOURNEY-CHAT-ARRIVE-005**: Once the question has appeared, the chat stop shall keep showing it for the rest of the page load, including when the visitor scrolls back through the pan.
- [x] **JOURNEY-CHAT-ARRIVE-006**: The chat stop shall let the visitor type in the message field and activate both buttons before the question has appeared.

## Focus

- [x] **JOURNEY-CHAT-FOCUS-001**: While the device is a laptop, when the question appears, the chat stop shall move keyboard focus to the message field.
- [x] **JOURNEY-CHAT-FOCUS-002**: While the device is a phone, the chat stop shall not move keyboard focus to the message field on its own.
- [x] **JOURNEY-CHAT-FOCUS-003**: While the message field has keyboard focus, the chat stop shall show the field's border at least 3 pixels thick in the `teal` role with the field filled in the `teal-tint` role, and shall not draw a focus outline in the `highlight` role around it.

## The on-screen keyboard

- [x] **JOURNEY-CHAT-KEYS-001**: While the message field has keyboard focus and the keyboard is open, the chat stop shall place the middle of the message field within 4 pixels of the middle of the visible part of the screen.
- [x] **JOURNEY-CHAT-KEYS-002**: While the message field has keyboard focus and the keyboard is open, the chat stop shall move the device, its wire and its floating text together, by the same distance.
- [x] **JOURNEY-CHAT-KEYS-005**: While the message field has keyboard focus and the keyboard is open, the chat stop shall show the newest bubble wholly within the visible part of the screen, above the message field.
- [x] **JOURNEY-CHAT-KEYS-003**: When the keyboard closes or the message field loses keyboard focus, the chat stop shall return the device to its resting place, with the device's screen centered on the screen as JOURNEY-CHAT-DEVICE-007 requires.
- [x] **JOURNEY-CHAT-KEYS-004**: While the keyboard is not open, the chat stop shall not move the device away from its resting place.

## Colors

- [x] **JOURNEY-CHAT-COLOR-001**: The chat stop shall fill the chat window's header in the `teal-tint` role, with its title in the `ink` role and its avatar in the `teal` role.
- [x] **JOURNEY-CHAT-COLOR-002**: The chat stop shall fill the visitor's bubbles and the Send button in the `teal` role, with their text in the `surface` role.
- [x] **JOURNEY-CHAT-COLOR-003**: The chat stop shall fill the agent's bubbles in the `surface` role, with their text and outline in the `ink` role.

## The ⓘ badge

- [x] **JOURNEY-CHAT-BADGE-001**: The chat stop shall show a round ⓘ badge at the right end of the chat window's header, inside the device's screen, as the stop's popup control, opening the Capital One internship popup.
- [x] **JOURNEY-CHAT-BADGE-002**: The chat stop shall not make the device itself a popup control or give it a highlight border.

## Floating text

- [x] **JOURNEY-CHAT-TEXT-001**: The chat stop's floating text shall show the title "Live Agent Chat Interface".
- [x] **JOURNEY-CHAT-TEXT-002**: The chat stop's floating text shall show "Capital One Internship (2022)" below the title, in a smaller font size than the title.
- [x] **JOURNEY-CHAT-TEXT-003**: The chat stop shall show the floating text below the device, horizontally centered on it within 2 percent of the screen's width, with no part of the text above the device's bottom edge and all of it on screen.
- [x] **JOURNEY-CHAT-TEXT-005**: While the chat stop is on screen, the chat stop shall show the floating text, including during the pan.

## Modes

- [x] **JOURNEY-CHAT-MODE-001**: While the page is in reduced-motion mode, the chat stop shall show the question from the start, without the pan.
- [x] **JOURNEY-CHAT-MODE-002**: While the page is in no-script mode, the chat stop shall show the question followed by a "Guest" visitor bubble, without the message field or the buttons.
