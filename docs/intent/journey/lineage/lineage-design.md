---
parent: journey
prefix: JOURNEY-LINEAGE
---

# Lineage stop

## Context and Design Philosophy

The lineage stop is stop 6 of the journey and represents the data-lineage work Devarsh did as a Capital One Software Engineer (`../journey-design.md § Stops`). Data lineage answers "where has this data been, and where is it now?". The stop answers that question about the visitor's own data: a lineage map of the journey they have just followed, one node for each place their data has been stored. The red dot carrying their data rides in from the buckets and splits into red rings around every node holding their name. As the visitor moves on, the rings gather back into one red dot on the wire just past the buckets, the alert the machine stop after this one picks up and fixes (`../journey-design.md § The red dot`).

The lineage map is the stop's main object. It invents nothing: its nodes are the places where the visitor's data was stored, in the order it reached them, joined by the wire it followed.

The lineage stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`), and flow owns the scroll, the modes and popups. Its stretch begins one screen after the buckets stop's, so the view pans from the buckets to it along the wire like any two neighboring stops, the map sliding in from the right, and it is caught at its start. Its finished picture is the map with its rings, as it stands at its start.

## The map

**The nodes.** Four nodes sit in a row on the wire, evenly spaced, in journey order: the calendar, the chat, the first bucket and the second bucket. Each is a circle in `surface` with an `ink` outline, with a small icon of the site's own drawing inside it (a calendar page, a speech bubble, a pail, a pail) and a one-word label below it in `ink-muted`, from the site's content file.

**The edges.** The wire runs through every node's middle, and between each pair of nodes a small `ink` chevron on the wire points right, the way a lineage map's edges point from source to destination.

**Where the name is.** The visitor's name was given at the chat and copied into both buckets, so three nodes hold it: the chat and the two buckets. Each of them gets a thick `accent` ring around its circle and its label turns `accent`. The calendar, which holds only the visitor's date and start, stays plain.

**Size and place.** The map sits on the wire's line with its border centered on the screen; the border holds the row and, past the last node, room for the dot at the gathering point, so the row itself sits a little left of center. The row is about 60% of the screen's width, narrower where the screen is small, so that the map's border and the red dot waiting at the gathering point both stay clear of the scroll-to-continue pill at the right edge (`../flow/flow-design.md § The scroll-to-continue pill`). It is never more than 68% of the screen's width on wide screens or 70% on tall ones.

**The gathering point** is a point on the wire just right of the last node, clear of that node's ring: "just past the buckets". The map's border takes it in, so a dot resting there sits inside the border.

## Arriving

The red dot carries the visitor's data on from the buckets (`../journey-design.md § The red dot`). In full-motion mode, as the view pans from the buckets stop to this one and the map slides in from the right, the dot comes out of the second bucket's right side, where the wire leaves it, and eases along the wire to the middle of the screen, arriving there by the time the pan is half done. It then holds the middle of the screen while the view pans on and the wire, and the map with it, slides past under it, as the dot does at the event stop: the dot stays where the visitor is looking and the journey moves. It is drawn as the journey's red dot always is, with its glow, and its tail trailing behind while it moves (`../../visual-design/visual-design-design.md § The red dot`). Nothing of it shows over the second bucket, so it is hidden as it leaves the bucket.

Until then the map has no rings. As the calendar node, the first on the map, slides past under the dot, the dot splits: in its place in the middle of the screen, at its size, the three rings appear, and they slide along the wire out to the three name-holding nodes, growing as they go, all arriving together after about 0.7 seconds, easing in and out, while the map glides on into place. The ride in and the split are one motion: the dot never waits. It is the hand-off (*The hand-off*), where the rings shrink and slide together into the dot, played backward. If the visitor reached the stop without the pan being seen, the rings still split out from the middle of the screen.

The arrival plays once per page load; after it, the rings stay. If the visitor scrolls back to the buckets and on again, no dot rides in. The map counts as **in view** once the rings have reached their nodes.

## The hand-off

As the visitor moves on from the stop, the map hands the alert over, following the stop's progress (0 at its start, 1 at its end):

- from 0 to 0.85, the three rings shrink and slide along the wire to the gathering point, where they merge into one red dot;
- the dot shows from progress 0.85 until the next stop's stage starts moving in, when the machine stop takes it over (`../machine/machine-design.md § The dot arrives`);
- the whole map stays on screen, and when the stop's stretch ends it slides off to the left with its stage, as every stop's picture does (`../flow/flow-design.md § The sideways camera`).

Scrolling back plays the hand-off backward: the dot splits back into the three rings. Before the arrival has played, the hand-off draws nothing.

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
| When the hand-off plays | Following the scroll position as the visitor moves on. | On its own clock after the reveal. | Gathering the highlights on its own would take the map away from a visitor still reading it. Tied to moving on, the map stays as long as the visitor rests on it, and scrolling back brings it back. |
| How the map arrives | Sliding in from the right with its stage, already whole, as every stop's picture does. | The view starting zoomed into the wire and pulling back to reveal the map. | Every stop arrives by sliding along the wire, so the map does too; a pull-back made the visitor wait on a bare wire and broke the journey's one way of moving. |
| How the rings appear | Split out of the arriving dot at the middle of the screen as the calendar node passes under it, and slide out to their nodes: the hand-off in reverse. | Popping in at their nodes one after another while the dot fades; the dot waiting until a separate reveal had finished. | The dot carried the visitor's data in; seeing it become the rings ties the red marks to that data. Starting as the first node passes the dot makes the ride in and the split one motion, the dot meeting the map rather than waiting for it, and mirroring the hand-off makes arriving and leaving read alike. |
| The map's border and text | Shown while the map is in view, so only once the rings have reached their nodes. | Shown throughout, as on every other stop; shown while the rings spread out. | The pulsing border arriving while the rings spread out would compete with them for the eye; it marks the map as something to click once the map's story has been told. |

