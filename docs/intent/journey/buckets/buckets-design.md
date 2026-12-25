---
parent: journey
prefix: JOURNEY-BUCKETS
---

# Buckets stop

## Context and Design Philosophy

The buckets stop is stop 5 of the journey and represents the S3 bulk-migration tool Devarsh built as a Capital One Associate Software Engineer (`../journey-design.md § Stops`). A migration copies data from one storage bucket to another, so the stop shows exactly that, with the visitor's own data: two buckets sit on the wire, the first holding the visitor's data as files, and copies of the files lift out of the first bucket and drop into the second, one after another, over and over while the stop is on screen.

The two buckets together are the stop's main object. The files are what the visitor watches: they stand for the visitor's own data, the name they just gave at the chat and the date they started, so the visitor sees their data being migrated. The originals stay in the first bucket, because a migration copies: the lineage stop after this one then finds the visitor's name in both buckets (`../journey-design.md § Stops`).

The buckets stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`), and flow owns the scroll, the modes and popups. Its stretch begins one screen after the chat stop's, so the view pans from the chat to the buckets along the wire like any two neighboring stops, and it is caught at its start. Nothing in the picture follows the scroll position: the copy plays on its own clock (see *The copy*).

## The picture

**The buckets.** Two storage buckets, drawn the same, side by side on the wire: open-topped, slightly tapered cylinders with a rim and a band around the middle, in the site's cartoon style (`../../visual-design/visual-design-design.md § The cartoon style`): even `ink` outline, a `body` front, a `shade` side, and the inside of the opening in `dark`, seen in the shared three-quarter view from slightly above so the opening shows. They carry no logo, label or provider's colors: they are buckets of the site's own drawing, and the floating text names what they stand for.

**Where they sit.** The pair is centered on the screen, each bucket vertically centered on the wire's line across the middle of the screen (`../journey-design.md § Stops`). The buckets stand well apart, with a gap of about one and a half buckets' width between them, so the copies have a wide arc to fly over (see *The copy*). On a screen at least as wide as it is tall the pair spans about half the screen's width; on a screen taller than wide, about 70%, which keeps the second bucket clear of the scroll-to-continue chevron at the screen's right edge (`../flow/flow-design.md § The scroll-to-continue pill`). Each bucket is a little taller than it is wide.

**The wire.** The wire comes in from the chat stop at the same height and width as the chat stop draws it, with no jog or gap, and enters the first bucket at the middle of its left side. A short length of wire joins the middle of the first bucket's right side to the middle of the second's left side, and the wire leaves the second bucket from the middle of its right side, on toward the lineage stop. Where it meets a bucket it attaches like a cable (`../../visual-design/visual-design-design.md § The wire`).

**The files.** Three files, the same in both buckets. Each is drawn as a small sheet of paper with a folded corner, `surface` with an `ink` outline, and three short lines across it standing for lines of text: the top line in `accent`, marking the file as the visitor's data, and the two below it in `ink-muted`. The lines are only strokes; the files carry no names, words or other text. They stand upright in a bucket, side by side, overlapping a little and staggered in height, the lower part hidden behind the bucket's front and the upper part, with the red line, showing above the rim.

## The copy

The copy repeats for as long as the stop's stage is on screen in full-motion mode, starting as the stage comes into view and stopping once it has left. One round:

1. **The second bucket is empty**; all three files stand in the first.
2. **Each file is copied in turn**, left to right, starting about 0.45 seconds apart: a copy lifts out of the first bucket from where the original stands, leaving the original in place, rises above the rim, arcs high over the gap between the buckets and drops into the second bucket into the same place, landing with a slight squash that settles, in the visual design's gentle style. Each flight takes about 1.5 seconds, so for most of the copy the three copies are in the air together, spread out along the arc like a stream of papers passing from one bucket to the other.
3. **Both buckets hold all three files** for about 1 second.
4. **The copies in the second bucket fade out** together over about 0.4 seconds, and after a short pause of about 0.6 seconds the next round begins.

A round takes about 4.5 seconds. Each flight eases in and out: it starts slowly as it lifts, moves fastest over the gap and slows as it drops. The top of each arc rises most of a bucket's height above where the file stood, so the flying file never overlaps either bucket's opening on the way across. As it flies the copy leans forward, its top tipping toward the second bucket: upright as it lifts out, leaning most, about 20 degrees, a little past the top of the arc, and straightening again as it drops in, so it lands upright. A flying copy is drawn in front of both buckets; a file in a bucket is drawn behind that bucket's front.

When the stage comes back on screen, a new round starts from the beginning. While a popup is open the copy keeps playing behind the dimmed page.

## The buckets as the popup control

The pair of buckets is the stop's main object and popup control (`../flow/flow-design.md § Popups`): activating either bucket opens the bulk-migration popup. One thick `highlight` border runs around the pair (`../../visual-design/visual-design-design.md § Clickable popup controls`), shown whenever the stop shows, pulsing like every popup control's.

## Floating text

Below the pair, centered under it, from the site's content file:

- a title, **S3 Bulk Migration Tool**;
- below it, in a smaller size, the role and its years: **Capital One, Associate Software Engineer** with the years in brackets, as the earlier stops give theirs.

The text shows whenever the stop shows, including during the pans in and out.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture, with no copy playing: all three files in both buckets, the steady highlight border, and the floating text.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Copy or move | The files are copied: the originals stay in the first bucket. | The files moving out of the first bucket into the second. | A bulk migration copies data and leaves the source in place until it is retired, and the lineage stop needs the name to be in both buckets to show it travelling. |
| What the files show | Three sheets with three lines standing for text, the top line red, and no words, the same for every visitor. | Files labelled `name.txt` and `date.txt`; printing the visitor's name on a file; a red band across the top; a single file. | Lines read at once as a document, where a blank sheet with a band reads less surely as paper. The red top line says the file is the visitor's data and ties it to the red of the lineage stop's highlights. Words on files this small would be too small to read on a phone. Three files make the copy read as a bulk migration of many things rather than one hop. |
| How a file crosses | It lifts out, arcs high over a wide gap, leaning forward as it goes, and drops into the second bucket; the three copies are in the air together. | Sliding along the wire between the buckets; buckets close together with a low arc; copies flying upright one at a time. | The wire enters each bucket at its side, below the rim, so a file sliding along it would have to pass through the buckets' walls. A high arc over a wide gap keeps the files visible all the way, and three leaning copies spread along it read at a glance as papers streaming from one place to another, the familiar picture of copying files. |
| How the copy plays | On its own clock, repeating in rounds for as long as the stage is on screen; the stop is caught at its start. | Driven by the scroll position and played once, with the stop caught where the copy finishes; a continuous stream of copies sinking out of sight into the second bucket. | A bulk migration is ongoing work moving many files, so a copy that keeps going reads truer than one played once, and the visitor sees it the moment they arrive without having to scroll through it. Emptying the second bucket between rounds shows each round arriving in an empty bucket, which a stream sinking into a full one would not. This is one of the two loops the visual design allows. |
| How the buckets look | Plain buckets of the site's own drawing, with no labels or logo. | A cloud provider's bucket icon; labelling the buckets "source" and "destination". | A provider's icon brings its branding into the site's own world of drawings. The direction of the copy already says which bucket is the source, and the floating text names the tool, so labels would only add words to the surface. |
| The popup control | One control, the pair of buckets, with one border around both. | Each bucket a separate control; only the first bucket. | The stop has one main object and one popup, and the migration is the two buckets together. |

## Open Questions & Future Decisions

- **The role's years and the popup's full story** come from Devarsh and go in the content file; until then the years and the popup text are placeholders.

## References

- `../journey-design.md`: Stops, The visitor's data, Each stop's main object.
- `../chat/chat-design.md`: the wire leaving the chat device.
- `../flow/flow-design.md`: scrubbed stops, catch points, popups, modes.
- `../visitor/visitor-design.md`: the visitor's data.
- `../../visual-design/visual-design-design.md`: the cartoon style, color roles, the wire, popup controls, typography, motion.
