---
parent: journey
prefix: JOURNEY-AIRPORT
---

# Airport stop

## Context and Design Philosophy

The airport stop is stop 8 of the journey and represents the check-in app system Devarsh built on Capital One's Lounges team as a Senior Software Engineer (`../journey-design.md § Stops`). The system checks travellers into airport lounges. The red dot brings the visitor's masked data in from the machine, and the stop issues the visitor a boarding pass with their name printed on it in the masked form the machine stop just produced, and checks it in for the lounge, so the visitor sees their now-safe data used by a real product.

The boarding pass is the stop's main object. The airport stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`), its stretch beginning one screen after the machine stop's, caught at its start. Nothing in its picture follows the scroll position: the printing and check-in play on their own clock.

## The boarding pass

A paper boarding pass in the site's cartoon style: a `surface` card with rounded corners and an even `ink` outline, split by a dashed perforation into a main part on the left and a stub on the right, about three to one. Across the main part's top runs a `dark` header band carrying, in `surface`, the words **Boarding pass**. Below it the printed fields, each a small label in `ink-muted` over a value in `ink`, the values in the monospace typeface:

| Field | Value |
|---|---|
| Passenger | The visitor's masked name, from the visitor interface. |
| From | The airport nearest the visitor, as far as their device's time zone tells (see *Where the pass flies from*); `SFO` when it cannot tell. |
| To | `JFK`; `SFO` when the visitor's airport is `JFK`, so the pass never flies to where it leaves from. |
| Date | The journey date, from the visitor interface, as day and short month (for example `25 DEC`); `TODAY` in the no-script presentation, where the page cannot know the visitor's date. |
| Flight | `DB 9`, the journey's ninth stop. |
| Seat | `1A`. |

The stub repeats the passenger and the seat, and carries a barcode drawn as vertical `ink` bars of varying width. The card's left and right sides sit on the wire, which runs into the left side and out of the right. The pass is about 46% of the screen's width on wide screens and 72% on tall ones, clear of the scroll-to-continue chevron at the right edge, centered on the screen and on the wire's line.

**The lounge stamp.** Once checked in, a round stamp sits over the main part’s lower right: an `ink` double ring with **Lounge** around its top and a check mark in its middle, turned slightly, at about 85% opacity as if inked.

The pass carries no airline's name, logo or colors.

## Where the pass flies from

The pass flies from the visitor's own airport, one more piece of their data printed on it. The browser reports the device's time zone without asking the visitor anything (for example `America/Chicago`), and most time zones are named after a city. A table kept with the stop pairs each such zone with its city's main airport: `America/Chicago` with `ORD`, `Europe/London` with `LHR`, `Asia/Kolkata` with `DEL`. The time zone is read in the browser and goes nowhere.

The match is coarse by nature: a whole time zone shares one airport, so every visitor on US Eastern time flies from `JFK` and every visitor on US Pacific time from `LAX`. A time zone the table does not hold (`Etc/UTC`, a remote research station), a browser that reports none, and the no-script presentation all fly from `SFO`. A visitor whose airport is `JFK`, the pass's usual destination, flies to `SFO` instead.

## The dot rides in

The red dot carries the visitor's masked data on from the machine (`../journey-design.md § The red dot`). In full-motion mode, as the view pans from the machine stop to this one, the dot comes out of the machine's outlet, where the wire leaves it, and eases along the wire to the middle of the screen by the time the pan is half done. It then holds the middle of the screen while the wire slides past under it, and goes in behind the pass as the pass's left edge passes it, the way it goes into the first bucket and the machine. It is drawn as the journey's red dot always is, with its glow and its tail (`../../visual-design/visual-design-design.md § The red dot`), and nothing of it shows over the machine or the pass. The ride follows the scroll both ways (`../journey-design.md § The red dot`): scrolling back toward the machine carries the dot back out of the pass into the outlet, every time, while the pass, once printed, stays printed.

## The dot rides on

Once the pass is issued, as the view pans on to the contact stop, the dot comes out of the pass's right side, where the wire leaves it, eases to the middle of the screen by the time that pan is half done, holds it, and goes in behind the contact stop's sign as the sign's left post passes it (`../contact/contact-design.md § The dot arrives`). Nothing of it shows over the pass or the post. It follows the pan both ways: scrolling back toward the pass returns it into the pass. The airport stop draws this ride, since the contact stop is a hold stop with no scrolled picture.

## Printing and check-in

As the dot goes wholly in behind the pass, the pass is issued, so the printing follows straight on from the ride; if the ride was not seen, it is issued when the stage reaches its place:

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
| When the printing starts | As the dot goes in behind the pass. | When the stage is exactly in place. | The glide slows into its catch point, so waiting for the last pixel leaves the visitor looking at a blank pass after the motion has visibly ended; starting as the dot goes in matches the buckets and the machine, and makes the dot's arrival and the printing one motion. |
| Whether the dot goes on past the machine | It rides on into the pass and from the pass to the contact stop's sign. | Ending at the machine. | The dot is the journey's one moving signal and shows where the visitor's data goes; the masked name is printed on the pass, so the dot carries it on to the end of the journey as it did between every earlier pair of stops. |
| What the fields say | The masked name, the journey date, a real route from the visitor's own airport to `JFK`, and flight and seat values drawn from the journey itself (stop 9, seat 1A). | Route codes made from the journey (`CAL` for the calendar to `DEV` for Devarsh); a fixed route; a real flight number too. | Real airport codes make the pass read at a glance as a boarding pass; made-up codes read as typos to a visitor who doesn't know the journey. Leaving from the visitor's own airport makes it their pass. The flight number stays the journey's own, so the pass names no real airline's flight. |
| How the visitor's airport is found | From the device's time zone, through a table kept with the stop. | Asking for the browser's location; looking the visitor's IP address up with an online service; the browser's language setting. | The time zone is available without a permission prompt and without anything leaving the browser. Asking for location would put a permission prompt in front of a portfolio; an IP lookup sends the visitor's address to a third party and most free services limit their use; the language setting names a country at best. A whole time zone sharing one airport is precise enough for a picture. |
| How the pass is built | Page elements styled in the cartoon style. | An SVG drawing with text inside it. | Most of the pass is text, and the masked name and date are visitor data every mode carries as readable text; page text wraps, scales and is read by crawlers and find in page. |
| What the check-in shows | A beam passing down the barcode and a lounge stamp. | A turnstile or lounge door opening. | The stamp says "checked into the lounge" on the pass itself, so the stop keeps one main object. |
| No `accent` on the pass | The name prints in `ink`. | The masked name in `accent`, as visitor data. | The name is masked now: no longer sensitive data in transit. Red stays the mark of data that still needs handling, which is what made it red up to the machine. |
