---
parent: journey
prefix: JOURNEY-CONTACT
---

# Contact stop

## Context and Design Philosophy

The contact stop is stop 9, the end of the journey (`../journey-design.md § Stops`). It shows Devarsh's personal LLM project, the Local Coding Assistant, which is still being built, and it is where the visitor reaches Devarsh. The whole stop is one construction sign standing on the wire: the project's title, a line saying what it is, and the links to reach Devarsh are written on the sign itself. The journey ends at a building site, the edge of what Devarsh is building now, with the way to get in touch right there on the barrier.

The sign is the stop's main object. Unlike every other main object it opens no popup: the stop has no popup at all, and the links on the sign are its only controls. The contact stop is a hold stop with no gate (`../flow/flow-design.md § Hold points and gates`): the page ends here, the scroll-to-continue pill does not appear, and the stop plays its own small animation once the visitor reaches it.

## The sign

A roadwork barricade in the cartoon style (`../../visual-design/visual-design-design.md § The cartoon style`), with traffic cones at its base:

- **The posts**: two upright `shade` posts outlined in `ink`, each standing on a short, wide `dark` foot.
- **The rails**: two long horizontal planks fixed across the front of the posts, one above the wire's line and one below it, each striped with broad diagonal bands of `signal` and `ink` and outlined in `ink`, reaching out past both posts. The gap between them is centered on the wire's line, so the wire runs in through the gap, passing behind the left post.
- **The board**: in front of the rails, centered between the posts, a `signal` plate with rounded corners and a thick `ink` outline, a small `shade` bolt with an `ink` rim near each corner, as if bolted on. It overlaps both rails and both posts, and is about three fifths of the sign's width.
- **The cones**: two traffic cones on the ground in front of the barricade's lower right, one standing and one tipped over on its side against it, each in `cone` with two `surface` bands and an `ink` outline.
- **The small sign**: a smaller "UNDER construction" plate fixed over the right end of the upper rail, tilted about 8 degrees clockwise as if hung there in a hurry, with a `shade` bolt near each top corner. It is a `signal` rectangle outlined in `ink`, with a band of diagonal `signal` and `ink` stripes along its top and bottom; between the bands, a crossed hammer and wrench in `ink` at the left and, to their right, **UNDER** in heavy capitals above **construction** in a smaller lowercase. It reaches past the right post and overlaps only the board's top-right corner, clear of the board's words.

The whole sign is one drawing, the small sign's words included; the board's words are page text laid over the board.

**What it says.** On the board, centered, from the site's content file: the title, **Local Coding Assistant**, in heavy capitals; below it in a smaller size, **Contact for questions or details**; and below that the two links to reach Devarsh, **LinkedIn** and **Email**, side by side. The words are in `ink` on the yellow, set in the site's typeface and sized with the sign so they always fit on the board, and the links are ordinary links. That the project is unfinished is said by the small sign, not the board.

**Size and place.** The sign is centered on the screen, the gap between its rails on the wire's line, about 34% of the screen's width on wide screens and 88% on tall ones, so the whole sign fits inside the screen. The wire comes in from the screen's left edge, through the gap between the rails and behind the left post, and ends behind the board; nothing of the wire shows right of the board.

## The dot arrives

The red dot rides in from the boarding pass along the wire, holding the middle of the screen, and goes in behind the sign's left post as the post's left edge passes it, having ridden in through the gap between the rails, the way it goes into every object it reaches (`../airport/airport-design.md § The dot rides on`).

## The flash

When the stop is reached, about 0.3 seconds later, so the glide onto it has settled, the rails' stripes flash once, brightening and returning over about 0.4 seconds: the journey has arrived. Then the stop's hold is done. The flash plays once per page load.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture: the sign with its words and links, with no flash.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| What the stop shows | Only the construction sign, with the project's title, line and links on it. | A half-built neural network with the sign in front of its unfinished layers and the text below; the visitor's name arriving as tokens. | The sign alone says "being built" at a glance and leaves one thing to look at at the journey's end; putting the words and links on it makes the way to reach Devarsh the main object rather than a caption under a drawing. |
| Where the words and links are | On the sign's board. | In floating text below the object, as on every other stop. | The sign is a natural place for writing, and its board gives the end of the journey a clear call to action; the other stops keep their text below their objects because their objects are pictures, not signs. |
| How the sign is drawn | As one inline drawing (posts, rails, board, bolts, cones and the small sign), with the board's words and links as page text laid over the board. | The words drawn into the picture; the board as a styled page panel. | One drawing keeps the sign in the same flat cartoon style as every other object and holds its proportions at every size; real text over the board scales with the sign, stays selectable and readable by assistive technology, and lets the links be ordinary links. |
| Whether the stop has a popup | No popup; the sign is not a control, and the links are the only things to click. | The sign as a popup control like every other main object, with the links laid on top of it. | The stop's whole message is already on the sign, so a popup would only repeat it; with nothing else clickable, the links are the one obvious action at the journey's end. |
| Where "under construction" is said | On a small slanted sign fixed to the barricade's upper right; the board's line asks the visitor to get in touch. | In the board's line, under the title. | The small sign says "unfinished" at a glance, as roadwork signs do, and frees the board's line for the call to action. Its words are drawn into the picture because they are part of the scenery, not text to read or select. |
| What the sign looks like | A roadwork barricade: two gray posts on feet, two striped rails across them, a yellow board bolted on in front, a small "UNDER construction" sign hung slanted on its upper right, and two traffic cones at its base, one tipped over. | An A-frame sign on two legs; the rails and board alone, with no posts or cones. | Posts, broad stripes, a bolted board and cones together read at once as a building site; the rails and board alone read as a banner rather than a barricade. |
| Where the rails stand | One above the wire's line and one below, the wire running in through the gap. | Both rails above the wire; the wire behind a rail. | With the gap on the wire's line the wire and the dot stay visible until they reach the board, as at every other stop, and the sign stays balanced on the wire. |
| What plays on arrival | The stripes flash once. | Nothing; the visitor's name arriving as tokens. | A brief flash marks that the journey has reached its end without asking the visitor to watch anything; the dot going in behind the sign has already carried the data there. |
