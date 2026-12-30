---
parent: journey
prefix: JOURNEY-LINEAGE
---

# Lineage stop

## Context and Design Philosophy

The lineage stop is stop 6 of the journey and represents the data-lineage work Devarsh did as a Capital One Software Engineer (`../journey-design.md § Stops`). Data lineage answers "where has this data been, and where is it now?". The stop answers that question about the visitor's own data: a lineage map of the journey they have just followed, one node for each place their data has been stored. The red dot carrying their data rides in from the buckets and goes into the map's first node, and red rings appear around every node holding their name. As the visitor moves on, the rings gather back into one red dot on the wire just past the buckets, the alert the machine stop after this one picks up and fixes (`../journey-design.md § The red dot`).

The lineage map is the stop's main object. It invents nothing: its nodes are the places where the visitor's data was stored, in the order it reached them, joined by the wire it followed.

The lineage stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`), and flow owns the scroll, the modes and popups. Its stretch begins one screen after the buckets stop's, so the view pans from the buckets to it along the wire like any two neighboring stops, the map sliding in from the right, and it is caught at its start. Its finished picture is the map with its rings, as it stands at its start.

## The map

**The nodes.** Four nodes sit in a row on the wire, evenly spaced, in journey order: the calendar, the chat, the first bucket and the second bucket. Each is a circle in `surface` with an `ink` outline, with a small icon of the site's own drawing inside it (a calendar page, a speech bubble, a pail, a pail) and a one-word label below it in `ink-muted`, from the site's content file.

**The edges.** The wire runs through every node's middle, and between each pair of nodes a small `ink` chevron on the wire points right, the way a lineage map's edges point from source to destination.

**Where the name is.** The visitor's name was given at the chat and copied into both buckets, so three nodes hold it: the chat and the two buckets. Each of them gets a thick `accent` ring around its circle and its label turns `accent`. The calendar, which holds only the visitor's date and start, stays plain.

**Size and place.** The map sits on the wire's line with its border and its row of nodes both centered on the screen: past the last node the border holds room for the dot at the gathering point, a fixed strip just wide enough for the dot, and it keeps a matching strip before the first node. The row is about 60% of the screen's width, narrower where the screen is small, so that the map's border and the red dot waiting at the gathering point both stay clear of the scroll-to-continue pill at the right edge (`../flow/flow-design.md § The scroll-to-continue pill`). It is never more than 68% of the screen's width on wide screens or 70% on tall ones.

**On a tall screen** the nodes sit closer together than on a wide one, with their rings a little tighter around them, so that in the narrow width a phone leaves beside the pill each circle is drawn larger: at least 6.5% of the screen's width across, against about 5% at the wide spacing. The chevrons there are drawn larger against the nodes than on a wide screen, so each still reads as an arrow on the wire, and the nodes stand far enough apart that every chevron has clear space on both sides, ringed node or not. The labels there are at least 12 pixels, or 3% of the screen's width on a screen narrower than 380 pixels, where the longest label would otherwise crowd its neighbor; each still reads, with clear space between neighbors. The map swaps between its wide and tall spacing when the screen turns, without a reload, as the devices do.

**The gathering point** is a point on the wire just right of the last node, clear of that node's ring, and far enough right that a dot resting there stands clear of the last node's circle: "just past the buckets". The map's border takes it in, so a dot resting there sits inside the border.

## Arriving

The red dot carries the visitor's data on from the buckets (`../journey-design.md § The red dot`). In full-motion mode, as the view pans from the buckets stop to this one and the map slides in from the right, the dot comes out of the second bucket's right side, where the wire leaves it, and eases along the wire to the middle of the screen, arriving there by the time the pan is half done. It then holds the middle of the screen while the view pans on and the wire, and the map with it, slides past under it, as the dot does at the event stop: the dot stays where the visitor is looking and the journey moves. It is drawn as the journey's red dot always is, with its glow, and its tail trailing behind while it moves (`../../visual-design/visual-design-design.md § The red dot`). Nothing of it shows over the second bucket, so it is hidden as it leaves the bucket.

Until then the map has no rings and no border. The calendar node, the first on the map, reaches the dot and passes in front of it: the dot goes in behind the calendar's circle the way it goes into the first bucket, and nothing of it shows over that circle. The moment the dot is wholly behind the circle, the data is on the map: the three red rings appear around the name-holding nodes, at once, together with the map's pulsing border and its floating text. From then on the map counts as **in view**.

The arrival follows the pan in both directions. Scrolling back toward the buckets before the calendar's circle has passed the dot plays it backward: the rings, the border and the text go, the dot comes back out from behind the calendar's circle, holds the middle of the screen and eases back into the second bucket. If the visitor reaches the stop without the pan being seen, the map is in view with its rings at once.

## The hand-off

As the visitor moves on from the stop, the map hands the alert over, following the stop's progress (0 at its start, 1 at its end):

- from 0 to 0.85, the three rings shrink and slide along the wire to the gathering point, where they merge into one red dot;
- the dot shows from progress 0.85 until the next stop's stage starts moving in, when the machine stop takes it over (`../machine/machine-design.md § The dot arrives`);
- the whole map stays on screen, and when the stop's stretch ends it slides off to the left with its stage, as every stop's picture does (`../flow/flow-design.md § The sideways camera`).

Scrolling back plays the hand-off backward: the dot parts back into the three rings. While the map is not in view, the hand-off draws nothing.

## The popup control

The map is the stop's main object and popup control (`../flow/flow-design.md § Popups`): activating it opens the lineage popup. One thick `highlight` border runs around the map (`../../visual-design/visual-design-design.md § Clickable popup controls`), pulsing like every popup control's, shown while the map is in view (*Arriving*).

## Floating text

Below the map, centered under it, from the site's content file: a title, **Data Lineage**, and below it in a smaller size the role, **Capital One, Software Engineer**. The text shows while the map is in view.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture: the whole map, the three name-holding nodes ringed, the steady border and the floating text, with no dot.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| How the map is drawn | The stop draws its own small map of the journey: four icon nodes on the wire. | Scaling the real stops down to show them all at once. | Scaling the real stages would put five full scenes, two devices and a running copy on screen at once, too small to read on a phone and costly to draw. Icons on the wire read at any size and still show the journey the visitor followed. |
| Which nodes the map shows | The four places that stored the visitor's data: the calendar, the chat and both buckets. | Every stop the data passed, the first device and the notification included; only the stops after the name was given; adding nodes for systems the visitor never saw. | A lineage map traces where data is stored, and the device and the notification only carried the data on, so leaving them out keeps the map short and readable on a phone. The unlit calendar shows that the map traces all the visitor's data and only some of it holds the name. Nodes the visitor never saw would invent data, which the journey does not do. |
| When the hand-off plays | Following the scroll position as the visitor moves on. | On its own clock once the rings show. | Gathering the highlights on its own would take the map away from a visitor still reading it. Tied to moving on, the map stays as long as the visitor rests on it, and scrolling back brings it back. |
| Where the row sits | Centered on the screen, the border keeping the dot's room on both sides of the row. | The row left of center, the border holding room for the dot on its right only. | The border holds the dot's room past the last node; kept on one side only, it pushes the row off the screen's middle while the border and the floating text below stay centered, and the row reads as misplaced. A matching strip before the first node centers the row at the cost of a slightly wider border. |
| The map on a tall screen | The same row with the nodes closer together, so each circle is drawn larger in the room left of the pill. | The wide spacing scaled down to fit (circles about 5% of a phone's width, too small to read their icons); two rows of two nodes. | The room beside the pill caps the map's width on a phone, so only closer spacing makes the circles larger while keeping all four on the one wire. Two rows would let the wire run through only two of them, and the map would stop reading as the one path the data took. |
| How the map arrives | Sliding in from the right with its stage, already whole, as every stop's picture does. | The view starting zoomed into the wire and pulling back to reveal the map. | Every stop arrives by sliding along the wire, so the map does too; a pull-back made the visitor wait on a bare wire and broke the journey's one way of moving. |
| How the rings appear | All three at once at their nodes, with the map's border, the moment the dot has gone in behind the calendar node's circle. | Splitting out of the dot and sliding out to their nodes; popping in one after another. | The dot going into the map's first node reads as the data entering the lineage map, as it enters the first bucket and the machine; the rings and border then appear together as the map's finished state, the way every stop's border simply shows. Rings sliding across the map compete with the map itself while the visitor is still taking it in. |
| Whether the arrival plays backward | It follows the pan both ways: scrolling back returns the dot into the second bucket. | Once per page load, the dot never showing again. | The dot is always where the visitor's data is; the hand-off already follows the scroll both ways, so the arrival does too. |
| The map's border and text | Shown while the map is in view, from the moment the dot has gone into the calendar node. | Shown throughout, as on every other stop. | The border and the rings mark the same moment, the data reaching the map; a border on a map with no rings yet would mark it as finished before its story has been told. |

