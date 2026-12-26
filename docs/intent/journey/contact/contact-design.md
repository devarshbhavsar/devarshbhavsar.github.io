---
parent: journey
prefix: JOURNEY-CONTACT
---

# Contact stop

## Context and Design Philosophy

The contact stop is stop 9, the end of the journey (`../journey-design.md § Stops`). It shows Devarsh's personal LLM project, the Assistant, which is still being built, and it is where the visitor reaches Devarsh. The whole stop is one construction sign standing on the wire: the project's title, a line saying what it is, and the links to reach Devarsh are written on the sign itself. The journey ends at a building site, the edge of what Devarsh is building now, with the way to get in touch right there on the barrier.

The sign is the stop's main object. The contact stop is a hold stop with no gate (`../flow/flow-design.md § Hold points and gates`): the page ends here, the scroll-to-continue pill does not appear, and the stop plays its own small animation once the visitor reaches it.

## The sign

An A-frame construction sign in the cartoon style (`../../visual-design/visual-design-design.md § The cartoon style`): a board, a `surface` panel with rounded corners and an even `ink` outline, with a band of diagonal stripes in `signal` and `ink` across its top, standing on two `ink` legs that splay out below it.

**What it says.** On the board, below the stripes, centered, from the site's content file: the title, **The Assistant**; below it in a smaller size, **A personal LLM project, under construction**; and below that the two links to reach Devarsh, **LinkedIn** and **Email**, side by side. The words are set in the site's typeface, so they read and scale like the rest of the site's text, and the links are ordinary links.

**Size and place.** The sign is centered on the screen, its board's middle on the wire's line; the legs hang below the board. The board is about 40% of the screen's width on wide screens and 80% on tall ones, and tall enough to hold its words with comfortable room. The wire comes in from the screen's left edge and runs behind the board; nothing of the wire shows right of the board.

## The dot arrives

The red dot rides in from the boarding pass along the wire, holding the middle of the screen, and goes in behind the sign's board as the board's left edge passes it, the way it goes into every object it reaches (`../airport/airport-design.md § The dot rides on`).

## The flash

When the stop is reached, about 0.3 seconds later, so the glide onto it has settled, the sign's stripes flash once, brightening and returning over about 0.4 seconds: the journey has arrived. Then the stop's hold is done. The flash plays once per page load.

## The popup control

The sign is the stop's main object and popup control: activating it anywhere but on its links opens the Assistant's popup. One thick `highlight` border runs around the whole sign, board and legs, pulsing like every popup control's, shown whenever the stop shows. The links sit on the sign but are not part of the control, so activating a link follows the link and does not open the popup.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture: the sign with its words and links and the steady border, with no flash.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| What the stop shows | Only the construction sign, with the project's title, line and links on it. | A half-built neural network with the sign in front of its unfinished layers and the text below; the visitor's name arriving as tokens. | The sign alone says "being built" at a glance and leaves one thing to look at at the journey's end; putting the words and links on it makes the way to reach Devarsh the main object rather than a caption under a drawing. |
| Where the words and links are | On the sign's board. | In floating text below the object, as on every other stop. | The sign is a natural place for writing, and its board gives the end of the journey a clear call to action; the other stops keep their text below their objects because their objects are pictures, not signs. |
| How the sign is drawn | As page elements: a styled board holding real text and links, legs drawn below. | One drawing with the words as drawn text. | Real text scales with the site's type, stays selectable and readable by assistive technology, and lets the links be ordinary links. |
| How the links sit on the popup control | The control covers the whole sign beneath its words; the links sit on top of it, outside it. | The links inside the control; no popup at this stop. | A link cannot sit inside a button, and every stop's main object opens its popup; layering keeps both: the sign opens the popup, the links stay links. |
| What plays on arrival | The stripes flash once. | Nothing; the visitor's name arriving as tokens. | A brief flash marks that the journey has reached its end without asking the visitor to watch anything; the dot going in behind the sign has already carried the data there. |
