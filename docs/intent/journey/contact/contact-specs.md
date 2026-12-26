# Contact stop — EARS Specs

Design: `contact-design.md`. "The model" is the contact stop's drawn neural network; "a layer" is one of its upright columns of nodes; "the built layers" are its input layer and two hidden layers; "the unfinished layers" are its two dashed layers. "The sign" is the construction sign in front of it; "the object" is the model and sign together. "The tokens" are the chips described in `contact-design.md § The tokens`; "the column" is where they rest. "The animation" is the tokens' arrival. "The wire's line" is the horizontal line through the middle of the stage.

## The model

- [x] **JOURNEY-CONTACT-DRAW-001**: The contact stop shall draw the model as five layers of circular nodes from left to right: an input layer of five nodes filled `detail`, two hidden layers of five nodes filled `surface`, each with an `ink` outline, and two unfinished layers of five and three nodes drawn as dashed `ink` outlines with no fill.
- [x] **JOURNEY-CONTACT-DRAW-007**: The contact stop shall join every node of each built layer to every node of the next built layer with a solid `ink-muted` line, join every node of the first unfinished layer to every node of the second with a dashed line, and draw no line from the last built layer to the first unfinished layer.
- [x] **JOURNEY-CONTACT-DRAW-002**: The contact stop shall draw the sign in front of the unfinished layers, overlapping them, with its board's middle below the wire's line and its legs reaching below the unfinished layers' lowest node, with stripes in the `signal` and `ink` roles and the words "Under construction" from the site's content file.
- [x] **JOURNEY-CONTACT-DRAW-003**: The contact stop shall center the object horizontally on the screen and each layer vertically on the wire's line, each within 2 pixels.
- [x] **JOURNEY-CONTACT-DRAW-004**: While the screen is at least as wide as it is tall, the contact stop shall make the object between 42% and 54% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-005**: While the screen is taller than it is wide, the contact stop shall make the object between 72% and 84% of the screen's width.
- [x] **JOURNEY-CONTACT-DRAW-006**: The contact stop shall run the wire from the screen's left edge through the built layers, ending left of the first unfinished layer, with no wire to the right of that point.

## The tokens

- [x] **JOURNEY-CONTACT-TOKEN-001**: The contact stop shall split the visitor's masked name, from the visitor interface, into tokens: each word into pieces of up to three characters from left to right, a space before a word starting that word's first piece.
- [x] **JOURNEY-CONTACT-TOKEN-002**: The contact stop shall draw each token as a `surface` chip with an `accent` outline and its characters in `accent` in the monospace typeface.
- [x] **JOURNEY-CONTACT-TOKEN-003**: While the animation is not playing, the contact stop shall show the tokens in one column, in order from top to bottom, centered on the wire's line, left of the first unfinished layer and right of the last built layer.
- [x] **JOURNEY-CONTACT-TOKEN-004**: When the visitor's name changes, the contact stop shall show the new tokens in the column without replaying the animation.

## The animation

- [x] **JOURNEY-CONTACT-PLAY-001**: When the contact stop is reached in full-motion mode, the contact stop shall play the animation once, starting between 0.2 and 0.5 seconds later.
- [x] **JOURNEY-CONTACT-PLAY-002**: While the animation plays, the contact stop shall send the tokens out from the middle input node's middle along the wire's line one after another, between 0.15 and 0.35 seconds apart, each reaching the column.
- [x] **JOURNEY-CONTACT-PLAY-003**: While the page is in full-motion mode and the animation has not played, the contact stop shall show no token.
- [x] **JOURNEY-CONTACT-PLAY-004**: When the last token has settled, the contact stop shall report its hold interaction done.

## The popup control

- [x] **JOURNEY-CONTACT-POPUP-001**: The contact stop shall make the object its popup control, so that activating it opens the contact stop's popup.
- [x] **JOURNEY-CONTACT-POPUP-002**: The contact stop shall show one `highlight` border around the object, pulsing in full-motion mode and steady otherwise.

## Floating text and the links

- [x] **JOURNEY-CONTACT-TEXT-001**: The contact stop shall show, centered below the object, a title, a smaller line, and the LinkedIn and email links, all from the site's content file.
- [x] **JOURNEY-CONTACT-TEXT-002**: The contact stop shall place the links outside the popup control.

## Modes

- [x] **JOURNEY-CONTACT-MODE-001**: While the page is in reduced-motion mode or the no-script presentation, the contact stop shall show the tokens in the column, with nothing moving.
