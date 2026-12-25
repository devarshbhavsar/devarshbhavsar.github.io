---
parent: journey
prefix: JOURNEY-LAPTOP
---

# Laptop stop

## Context and Design Philosophy

The laptop stop is stop 2 of the journey and represents Devarsh's Dick's Sporting Goods internship, where Devarsh built a golf club-fitting appointment scheduler (`../journey-design.md § Stops`). It is the first stop after the landing page and the first cartoon object the visitor meets.

Its whole job is one reveal: the calendar the visitor just used was on a device all along. As the visitor scrolls, the view pulls back from the calendar to show it on the screen of a laptop, or of a phone on a tall screen (`../journey-design.md § The devices`). The device then rests, and becomes the first object the visitor can click for the story of a role. A calendar on a device is the natural picture of an appointment scheduler, so the reveal carries the Dick's role without extra words.

The laptop stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`): the scroll position is the playhead, and flow owns the scroll, the modes and popups.

## The device

The device is a laptop on a screen at least as wide as it is tall, and a phone on a screen taller than it is wide. It follows the screen's current shape, so rotating a phone swaps the device.

Both are new cartoon drawings in the site's style (`../../visual-design/visual-design-design.md`): even ink outline, flat fills from the color roles, one shade tone. Unlike the other cartoon objects, which use a three-quarter view, the device is drawn face-on, so its screen faces the visitor squarely and can line up with the visitor's own screen. The laptop has a lid with a thin bezel and a base with a keyboard hint; the phone has a body with a thin bezel. The device's body is `body`, its details `detail` and `shade`.

**The device's screen has the same shape as the visitor's screen.** That is what lets the zoom-out be seamless: at its start, the device's screen exactly covers the visitor's screen, showing the calendar exactly as the landing page showed it. The rest of the device is drawn around that screen.

## What the screen shows

The device's screen shows the landing page's calendar, drawn by the same calendar component (`../calendar/calendar-design.md § What this stop gives other nodes`), laid out at the visitor's full screen size and scaled down with the device. Everything on it matches what the visitor just left: the month, today's red circle, the event, the sidebar where the screen is wide enough, and "learn more" with its outline gone (the calendar gate is completed).

That copy of the calendar is a picture: nothing on it responds to the pointer or keyboard, and screen readers skip it (the calendar stop's own section is the readable one). "Learn more" stays visible on it, unclickable.

## The zoom-out

The stop's stretch of scroll divides in two:

| Progress | What happens |
|---|---|
| 0 to 0.6 | **The zoom-out.** The device and its floating text zoom out together as one picture. It starts scaled so the device's screen exactly covers the visitor's screen, which puts the text far off the screen below it, and the whole picture shrinks smoothly to its resting size about the middle of the screen, so the text comes up into view and settles below the device at the same moment the device settles. The motion eases out, slowing as it settles, with a slight settle at the end in the visual design's gentle style. |
| 0.6 to 1 | **The rest.** The device and its text hold still at their resting size. The device's highlight border fades in over about a third of a second as it settles, and fades out the same way when the visitor scrolls back into the zoom-out, so the settle reads as one smooth moment rather than a switch. The start of the wire is shown. |

At its resting size the device takes about half the screen's width for a laptop and about half its height for a phone.

**The resting layout.** The device's screen rests centered on the visitor's screen, both across and up and down, so the middle of its screen sits on the wire's line across the middle of the screen (`../journey-design.md § Stops`); a laptop's base hangs below that. The floating text rests below the device, centered under it. This is the same for a laptop and a phone. Because the device's screen starts covering the visitor's screen and ends centered on it, the zoom-out shrinks straight toward the middle without drifting sideways.

Scrolling back up plays the zoom-out in reverse, as every scrubbed stop does.

**The zoom-out starts on the calendar's own screen.** In full-motion mode, the laptop stop's stretch of scroll begins where the calendar stop's hold point is, not a screen below it. The calendar never slides out of view: the first bit of scrolling down from the calendar is the start of the zoom-out. While progress is 0 the calendar stop itself shows, so its "learn more" stays the one that is clicked; as soon as progress passes 0, the device takes over, and its first frame is the same picture.

**Where the glide lands.** Completing the calendar gate glides the visitor to progress 0.6 (`../flow/flow-design.md § Hold points and gates`), so clicking "learn more" plays the zoom-out and lands on the resting device.

## The device as the popup control

The device is the laptop stop's main object and popup control (`../flow/flow-design.md § Popups`): activating it opens the Dick's popup. It carries the thick `highlight` border (`../../visual-design/visual-design-design.md § Clickable popup controls`) while it rests. During the zoom-out it is already the same control, so the border appears as it settles.

## Floating text and the wire

The floating text names the project and the role, from the site's content file:

- a title, **Appointment Scheduling App**;
- below it, in a smaller size, **Dick’s Sporting Goods Internship (2020)**.

The wire starts at the middle of the device's right side, level with the middle of its screen, and runs straight right from there across the middle of the screen to the event stop. The red dot of the event stop appears at that point.

## Modes

- **Reduced-motion mode** shows the finished picture: the device at rest, with the calendar on its screen, the floating text and the wire.
- **No-script presentation** shows the same finished picture, with the calendar in its no-script form (no dates, `../calendar/calendar-design.md § What the screen shows`).

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|----------|--------|------------------------|-----------|
| What the device's screen shows | The landing calendar exactly as it was. | The calendar filling in with example club-fitting appointments as it zooms out. | Keeping the calendar unchanged makes the reveal read as one continuous object, and keeps today's red circle in place for the event stop. Example appointments would be made-up data on the screen. |
| "Learn more" on the device's screen | Stays visible, unclickable. | Fading it away during the zoom-out. | The screen stays a faithful picture of the calendar the visitor just used; the device itself is the one clickable thing, marked by its highlight border. |
| How the zoom-out stays seamless | The device's screen is drawn with the visitor's screen's shape, and starts scaled to cover it exactly. | A fixed-shape screen with a crossfade from the calendar. | Matching the shape lets the first frame of the stop look exactly like the landing page, so the pull-back reads as one camera move. |
| The stretch starts on the calendar's screen | The laptop stop's stretch begins at the calendar's hold point, and the calendar shows while progress is 0. | The stretch starting one screen below the calendar, as stops normally follow each other. | Starting below would slide the calendar away and bring in an identical picture of it, so leaving the calendar would look like arriving back at it. |
| Where the glide lands | Progress 0.6, where the device settles. | The start of the stop. | The start of the stop looks exactly like the calendar, so landing there shows no change; landing at the rest plays the reveal. |
| Where the device rests | Its screen centered on the visitor's screen, with the text below it, for a laptop and a phone alike. | The device and text side by side, centered as a pair; the text above the device. | The wire leaves the device to the right across the middle of the screen, so text to the right would sit on the wire. Centering the screen puts it on the wire's line and lets the zoom-out shrink straight toward the middle. Below, the text reads after the picture, as at every stop. |
| How the text arrives | The text zooms out with the device as one picture, from off the screen into its place below the device. | The text appearing only once the device has settled; the text fading in at its resting place during the zoom-out. | The device and its words are one stop; arriving together, at the same moment and the same motion, keeps the text from lagging behind the device or appearing out of nowhere below it. |
| Split of the stretch | Zoom-out over the first 60%, rest over the last 40%. | Zoom-out over the whole stretch; a short rest. | The rest gives the visitor a still moment to read the floating text and notice the device can be clicked before the next stop starts. |
| The device faces the visitor | Drawn face-on. | The three-quarter view the other cartoon objects use. | Only a face-on screen can match the visitor's screen exactly at the start of the zoom-out. |
| The drawings | New cartoon laptop and phone in the site's style. | Tracing the reference laptop. | The reference sets the style; the site's own drawings keep the design original and consistent with the other objects. |

## Open Questions & Future Decisions

### Deferred
None.

## References

- `../journey-design.md`: Stops, The devices.
- `../calendar/calendar-design.md`: the calendar component this stop shows.
- `../flow/flow-design.md`: scrubbed stops, popups, modes.
- `../../visual-design/visual-design-design.md`: cartoon rules, popup controls, motion.
