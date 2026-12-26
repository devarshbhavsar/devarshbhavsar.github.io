---
parent: journey
prefix: JOURNEY-MACHINE
---

# Machine stop

## Context and Design Philosophy

The machine stop is stop 7 of the journey and represents the sensitive-data remediation Devarsh built as a Capital One Senior Software Engineer (`../journey-design.md § Stops`). Remediation takes data that lineage has found somewhere it should not be and makes it safe. The stop shows that happening to the visitor's own name: the red dot the lineage stop raised rides the wire into a processing machine, the machine shows the visitor's name in its window, a scanning beam sweeps across it, and each letter it passes is masked, until the window shows the masked name (`../visitor/visitor-design.md § Masking rule`).

The machine is the stop's main object. The machine stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`), its stretch beginning one screen after the lineage stop's, caught at its start. Like the buckets stop, nothing in its picture follows the scroll position except the dot's ride in: the scan plays on its own clock.

## The machine

A boxy processing machine in the site's cartoon style (`../../visual-design/visual-design-design.md § The cartoon style`), in the shared three-quarter view: a `body` casing with a `shade` right side and top edge, rounded corners and an even `ink` outline. On its left side, on the wire's line, a short funnel-shaped **intake** where the wire goes in; on its right side a small **outlet** where the wire comes out. On its front, a wide **window** in `screen` with a `dark` bezel, where the visitor's name shows in the monospace typeface; above the window a row of three small round lamps in `detail`, and below it a vent of three short slots. The machine is about 44% of the screen's width on wide screens and 72% on tall ones, centered on the screen and on the wire's line, the window's middle on that line too.

The machine carries no logo or words of its own; its floating text names what it stands for.

## The dot arrives

The red dot the lineage stop gathered on the wire rides on into the machine during the pan from the lineage stop to this one. It starts where the lineage stop left it, at the gathering point, and eases along the wire to the middle of the screen over the first half of the pan. There it holds while the view pans on and the wire slides past under it, as the dot does at the event stop, until the machine's intake arrives at the middle of the screen and takes it in. It is drawn as the journey's red dot always is (`../../visual-design/visual-design-design.md § The red dot`), never shown over the machine, and its tail grows and fades with the pan as at the buckets stop. The ride follows the scroll both ways (`../journey-design.md § The red dot`): scrolling back toward the lineage stop carries the dot back out of the intake to the gathering point, every time, while the scan, once played, stays done. With the name masked, the dot leaves again by the outlet on the machine's right side as the view pans on to the airport stop, which draws that ride (`../airport/airport-design.md § The dot rides in`).

## The scan

As the dot goes wholly into the intake, the machine takes the data in, so the scan follows straight on from the ride; if the dot's ride was not seen, it starts when the stage reaches its place:

1. The intake lamps blink: the three lamps light `accent` one after another, left to right, about 0.12 seconds apart, and go out.
2. The window shows the visitor's name in `accent`, the visitor's data as it arrived.
3. A scanning beam, a thin vertical `accent` bar with a faint band on its trailing side, sweeps across the window from left to right over about 1.6 seconds, easing in and out.
4. Each letter the beam has passed shows masked, in `ink`: the masked name is revealed behind the beam while the unmasked name shows ahead of it.
5. When the beam leaves the window, the masked name stands alone in `ink`, the first lamp lights `ink` and stays, and the scan is over.

The scan plays once per page load. Afterwards the window shows the masked name, and a name changed later shows masked at once. The name and its masked form both come from the visitor interface (`../visitor/visitor-design.md § The interface`).

## The popup control

The machine is the stop's main object and popup control: activating it opens the remediation popup. One thick `highlight` border runs around it, pulsing like every popup control's, shown whenever the stop shows.

## Floating text

Below the machine, centered under it, from the site's content file: a title, **Sensitive Data Remediation**, and below it in a smaller size the role, **Capital One, Senior Software Engineer**. The text shows whenever the stop shows.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture: the machine with the masked name in its window in `ink`, no beam and no dot, the steady border and the floating text.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| What the machine shows | The visitor's name in a window, masked letter by letter behind a scanning beam. | Files going in and coming out masked; a red dot going in and a grey one coming out. | Watching their own name turn into `XxXx` is the remediation made concrete, and it is the exact form the boarding pass and the contact stop show next. |
| When the scan plays | Once, on its own clock, as the dot goes into the intake. | Following the scroll position across the stop's stretch. | A scroll-driven scan would play while the visitor glides on to the airport, so the resting picture would show the name unmasked. On its own clock it plays where the visitor is looking, as the buckets stop's arrival does. |
| Who draws the dot on its ride in | The machine stop, from the lineage stop's gathering point to the intake. | The lineage stop, through the pan. | The stop the dot rides into owns its ride, as the buckets stop owns the ride from the chat; the lineage stop's dot ends where the pan begins. |
| The window's text | Page text laid over the drawing. | Text inside the drawing. | The name in the window is visitor data every mode must carry as readable text; page text is read by crawlers, screen readers and find in page, and it updates through the visitor interface like every other name on the page. |
