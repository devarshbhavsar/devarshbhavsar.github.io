---
parent: journey
prefix: JOURNEY-AIRPORT
---

# Airport stop

## Context and Design Philosophy

The airport stop is stop 8 of the journey and represents the check-in app system Devarsh built on Capital One's Lounges team as a Senior Software Engineer (`../journey-design.md § Stops`). The system checks travellers into airport lounges. The stop issues the visitor a boarding pass with their name printed on it in the masked form the machine stop just produced, and checks it in for the lounge, so the visitor sees their now-safe data used by a real product.

The boarding pass is the stop's main object. The airport stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`), its stretch beginning one screen after the machine stop's, caught at its start. Nothing in its picture follows the scroll position: the printing and check-in play on their own clock.

## The boarding pass

A paper boarding pass in the site's cartoon style: a `surface` card with rounded corners and an even `ink` outline, split by a dashed perforation into a main part on the left and a stub on the right, about three to one. Across the main part's top runs a `dark` header band carrying, in `surface`, the words **Boarding pass**. Below it the printed fields, each a small label in `ink-muted` over a value in `ink`, the values in the monospace typeface:

| Field | Value |
|---|---|
| Passenger | The visitor's masked name, from the visitor interface. |
| From | `SFO`, San Francisco. |
| To | `JFK`, New York. |
| Date | The journey date, from the visitor interface, as day and short month (for example `25 DEC`); `TODAY` in the no-script presentation, where the page cannot know the visitor's date. |
| Flight | `DB 9`, the journey's ninth stop. |
| Seat | `1A`. |

The stub repeats the passenger and the seat, and carries a barcode drawn as vertical `ink` bars of varying width. The card's left and right sides sit on the wire, which runs into the left side and out of the right. The pass is about 46% of the screen's width on wide screens and 72% on tall ones, clear of the scroll-to-continue chevron at the right edge, centered on the screen and on the wire's line.

**The lounge stamp.** Once checked in, a round stamp sits over the main part’s lower right: an `ink` double ring with **Lounge** around its top and a check mark in its middle, turned slightly, at about 85% opacity as if inked.

The pass carries no airline's name, logo or colors.

## Printing and check-in

When the airport stop's stage first reaches its place, the pass is issued:

1. The printed values type out one field after another, each a character at a time, about 35 milliseconds per character, the passenger's masked name first.
2. A check-in beam, a thin `ink` line, passes once down the stub's barcode over about 0.5 seconds: the pass is scanned at the lounge.
3. The lounge stamp lands: it appears at 1.4 times its size and settles to its size with a slight squash, in about 0.3 seconds.

This plays once per page load. Afterwards the pass stays printed and stamped, and a name changed later shows on it at once.

## The popup control

The pass is the stop's main object and popup control: activating it opens the check-in popup. One thick `highlight` border runs around it, pulsing like every popup control's, shown whenever the stop shows.

## Floating text

Below the pass, centered under it, from the site's content file: a title, **Lounge Check-In App**, and below it in a smaller size the role, **Capital One, Senior Software Engineer**. The text shows whenever the stop shows.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture: the pass fully printed and stamped, with no beam, the steady border and the floating text.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| What the fields say | The masked name and the journey date, a real coast-to-coast route (`SFO` to `JFK`), and flight and seat values drawn from the journey itself (stop 9, seat 1A). | Route codes made from the journey (`CAL` for the calendar to `DEV` for Devarsh); a real flight number too. | Real airport codes make the pass read at a glance as a boarding pass; made-up codes read as typos to a visitor who doesn't know the journey. The flight number stays the journey's own, so the pass names no real airline's flight. |
| How the pass is built | Page elements styled in the cartoon style. | An SVG drawing with text inside it. | Most of the pass is text, and the masked name and date are visitor data every mode carries as readable text; page text wraps, scales and is read by crawlers and find in page. |
| What the check-in shows | A beam passing down the barcode and a lounge stamp. | A turnstile or lounge door opening. | The stamp says "checked into the lounge" on the pass itself, so the stop keeps one main object. |
| No `accent` on the pass | The name prints in `ink`. | The masked name in `accent`, as visitor data. | The name is masked now: no longer sensitive data in transit. Red stays the mark of data that still needs handling, which is what made it red up to the machine. |
