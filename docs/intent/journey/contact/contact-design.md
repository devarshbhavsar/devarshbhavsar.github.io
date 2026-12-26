---
parent: journey
prefix: JOURNEY-CONTACT
---

# Contact stop

## Context and Design Philosophy

The contact stop is stop 9, the end of the journey (`../journey-design.md § Stops`). It shows Devarsh's personal LLM project, the Assistant, which is still being built, and it is where the visitor reaches Devarsh. The whole stop is one construction sign standing on the wire: the project's title, a line saying what it is, and the links to reach Devarsh are written on the sign itself. The journey ends at a building site, the edge of what Devarsh is building now, with the way to get in touch right there on the barrier.

The sign is the stop's main object. The contact stop is a hold stop with no gate (`../flow/flow-design.md § Hold points and gates`): the page ends here, the scroll-to-continue pill does not appear, and the stop plays its own small animation once the visitor reaches it.

## The sign

A roadwork barricade in the cartoon style (`../../visual-design/visual-design-design.md § The cartoon style`), drawn with no posts or legs:

- **The rails**: two long horizontal planks, one above the wire's line and one below it, each striped with broad diagonal bands of `signal` and `ink` and outlined in `ink`. The gap between them is centered on the wire's line, so the wire runs in through the gap.
- **The board**: in front of the rails, a `signal` plate with rounded corners and an even `ink` outline, a small `shade` bolt with an `ink` rim near each corner, as if bolted on. It overlaps both rails, and the rails reach out past it on both sides, about a quarter of the board's width on wide screens and a tenth on tall ones; above and below, the rails stand a little past the board's top and bottom edges.

**What it says.** On the board, centered, from the site's content file: the title, **The Assistant**, in heavy type; below it in a smaller size, **A personal LLM project, under construction**; and below that the two links to reach Devarsh, **LinkedIn** and **Email**, side by side. The words are in `ink` on the yellow, set in the site's typeface so they read and scale like the rest of the site's text, and the links are ordinary links.

**Size and place.** The sign is centered on the screen, the board's middle on the wire's line. The board is about 36% of the screen's width on wide screens and 68% on tall ones, so the whole sign and its border fit inside the screen, and tall enough to hold its words with comfortable room. The wire comes in from the screen's left edge through the gap between the rails and runs behind the board; nothing of the wire shows right of the board.

## The dot arrives

The red dot rides in from the boarding pass along the wire, holding the middle of the screen, and goes in behind the sign's board as the board's left edge passes it, having ridden in through the gap between the rails, the way it goes into every object it reaches (`../airport/airport-design.md § The dot rides on`).

## The flash

When the stop is reached, about 0.3 seconds later, so the glide onto it has settled, the rails' stripes flash once, brightening and returning over about 0.4 seconds: the journey has arrived. Then the stop's hold is done. The flash plays once per page load.

## The popup control

The sign is the stop's main object and popup control: activating it anywhere but on its links opens the Assistant's popup. One thick `highlight` border runs around the whole sign, rails and board, pulsing like every popup control's, shown whenever the stop shows. The links sit on the sign but are not part of the control, so activating a link follows the link and does not open the popup.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture: the sign with its words and links and the steady border, with no flash.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| What the stop shows | Only the construction sign, with the project's title, line and links on it. | A half-built neural network with the sign in front of its unfinished layers and the text below; the visitor's name arriving as tokens. | The sign alone says "being built" at a glance and leaves one thing to look at at the journey's end; putting the words and links on it makes the way to reach Devarsh the main object rather than a caption under a drawing. |
| Where the words and links are | On the sign's board. | In floating text below the object, as on every other stop. | The sign is a natural place for writing, and its board gives the end of the journey a clear call to action; the other stops keep their text below their objects because their objects are pictures, not signs. |
| How the sign is drawn | The rails' stripes as inline drawings, flat-filled like every cartoon object; the board as a styled panel holding real text and links. | One drawing with the words as drawn text; the stripes as a repeating gradient. | Real text scales with the site's type, stays selectable and readable by assistive technology, and lets the links be ordinary links, so the board is a page element; the stripes stay drawings so the sign keeps the flat cartoon fills of every other object. |
| How the links sit on the popup control | The control covers the whole sign beneath its words; the links sit on top of it, outside it. | The links inside the control; no popup at this stop. | A link cannot sit inside a button, and every stop's main object opens its popup; layering keeps both: the sign opens the popup, the links stay links. |
| What the sign looks like | A roadwork barricade: two striped rails with a yellow board bolted on in front, no posts or legs. | An A-frame sign on two legs; a barricade on posts, with cones. | The barricade's broad stripes and bolted yellow board read at once as a building site and give the words a large, plain panel; legs and posts add lines below the sign that say nothing, and cones would need a color the palette does not have. |
| Where the rails stand | One above the wire's line and one below, the wire running in through the gap. | Both rails above the wire; the wire behind a rail. | With the gap on the wire's line the wire and the dot stay visible until they reach the board, as at every other stop, and the sign stays balanced on the wire. |
| What plays on arrival | The stripes flash once. | Nothing; the visitor's name arriving as tokens. | A brief flash marks that the journey has reached its end without asking the visitor to watch anything; the dot going in behind the sign has already carried the data there. |
