---
parent: journey
prefix: JOURNEY-EVENT
---

# Event stop

## Context and Design Philosophy

The event stop is stop 3 of the journey and represents Devarsh's Philips Respironics internship, where Devarsh worked on a notification system (`../journey-design.md § Stops`). A notification is a small signal sent from one place to another, so the stop shows exactly that: a glowing red dot comes out of the laptop or phone where the wire leaves it and travels right along the wire toward the next device. The view travels with the dot, so the dot stays in the middle of the screen and the wire and the devices move past it.

The red dot is the stop's main object. It pauses halfway along the wire, and while it waits it carries the Philips role's few words and can be clicked for the full story. There is no other object at this stop: the dot on the wire is the whole picture.

The event stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`): the scroll position is the playhead, and flow owns the scroll, the modes and popups.

## Where the wire runs

The wire leaves the first device from the middle of its right side and runs straight right across the middle of the screen to the second device (`../laptop/laptop-design.md § Floating text and the wire`). The event stop draws the wire at that same height and width, so it reads as one continuous line from the laptop stop through this stop to the chat stop. During this stop the view moves sideways with the dot (`../flow/flow-design.md § The sideways camera`), so the first device leaves to the left and the second comes in from the right.

## The red dot

One red dot in the `accent` color, 28 pixels across, with a soft glow of the same color around it and a short tail that fades out behind it while it moves. The glow is what makes it read as a light rather than a flat circle. The tail's length follows how fast the wire is moving under the dot, which is the dot's speed along the wire: as the dot sets off from the pause it grows out smoothly from nothing as the visitor keeps scrolling, and as the dot slows into the pause it shrinks back to nothing, so the tail never appears or vanishes all at once. While the view holds still through the pause, the tail is gone. Both devices are drawn in front of the dot, its glow and its tail, so nothing of the dot ever glows over a device: as it sets off, the dot emerges from under the first device's right edge, and at the end it goes in behind the second device's left edge.

## The journey of the dot

The stop's stretch begins on the laptop stop's last screen, with the device at rest, in the same way the laptop stop begins on the calendar's screen: the dot appears on the device the visitor is looking at, before anything moves.

| Progress | What happens |
|---|---|
| 0 to 0.25 | **The dot sets off.** The view eases right from the laptop stop's screen to this stop's. The dot is in the middle of the screen, hidden behind the device at first; as the device moves left and out of view, the dot comes out from under its right side, where the wire leaves it. |
| 0.25 to 0.5 | **The pause.** The view holds still on this stop's screen, with the dot in the middle of the screen, its floating text and its pulsing highlight ring. Nothing on screen moves. |
| 0.5 to 1 | **The dot continues.** The view eases on right from this stop's screen to the chat stop's, and the chat stop's device comes into view from the right (`../chat/chat-design.md § The pan into the chat`). This is the stop's last screen, where the chat stop's stretch begins. The dot stays in the middle of the screen while the device comes toward it, and goes in through the middle of the device's left side; at progress 1 the device is centered and the dot is inside it, out of sight. From then on, through the chat stop and beyond, the dot stays out of sight; the dot that later leaves the chat device for the buckets is the buckets stop's own (`../buckets/buckets-design.md`). |

Over the whole stretch the event stop steers the view (`../flow/flow-design.md § The sideways camera`), and the dot's place on the screen never changes: the dot's travel along the wire is the view's travel. Measured against the wire, the dot only ever moves right.

Scrolling back plays all of this in reverse, as every scrubbed stop does.

## The dot as the popup control

The dot is the event stop's popup control (`../flow/flow-design.md § Popups`): activating it opens the Philips popup. While it pauses it carries the pulsing `highlight` ring around its glow (`../../visual-design/visual-design-design.md § Clickable popup controls`). While it travels the ring is hidden, as the laptop's border is during its zoom-out.

## Floating text

Below the paused dot, centered under it:

- a title, **Notification System**;
- below it, in a smaller size, **Philips Respironics Internship (2021)**.

The words come from the site's content file. They fade in as the dot settles into its pause and fade out as it leaves, as the laptop's text does.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the dot paused in the middle of the wire, with its glow, ring and floating text: the moment that carries the stop's meaning.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|----------|--------|------------------------|-----------|
| What the stop shows | One glowing red dot travelling the wire, pausing halfway. | A separate object for the role in the middle of the wire; several red lights in a row. | A notification is a single signal in transit; one dot keeps the picture as simple as the idea. |
| Where the dot starts | A new dot appears at the start of the wire, at the device's right side. | Today's red circle lifting off the calendar on the device's screen and becoming the dot. | The calendar stays the picture the visitor already knows; the notification is new, sent out from the device. |
| The popup control | The paused dot, with the pulsing highlight ring. | A separate button beside the dot; no popup for this stop. | Every stop after the landing page opens its role's story from its main object, and the dot is this stop's. |
| The split of the stretch | Travel 0 to 0.25, pause 0.25 to 0.5, continue 0.5 to 1. | No pause; a pause at the end of the stretch; travel 0 to 0.4, pause 0.4 to 0.7, continue 0.7 to 1. | The pause gives the visitor time to read the text and click before the dot moves on; pausing halfway keeps the dot visibly in transit between two devices. The last leg is the stop's last screen because that is where the chat stop's stretch begins: the dot and the arriving device start moving together and finish together. A last leg shorter than that screen would have the device arrive while the dot still waits. |
| Where the stretch starts | On the laptop stop's last screen. | One screen below the laptop stop. | Starting below would slide the device away before the dot appears on it, breaking the link between the device and the dot it sends. |
| How the dot travels | The view follows the dot: the dot stays in the middle of the screen while the wire and the devices move past it, each leg easing in and out. | The view moving at one steady speed while the dot moves across the screen; the dot coming out at the device's side and travelling to the middle of the screen before the view follows it. | The dot is what the visitor watches, so it holds still where the eye already is. A view at one speed with the dot travelling on its own makes the dot drift left and right across the screen and leaves the first device sliding away during the pause. Starting the dot in the middle, hidden behind the device, lets it come out where the wire leaves the device without ever moving on screen. |
| Where the floating text sits | Below the paused dot, on every screen. | To the right of the dot. | The wire runs right from the dot, so text there would sit on the wire, and below matches every other stop. |
| The finished picture in reduced motion and without JavaScript | The paused dot. | The scene's last frame, with the dot leaving the screen. | The pause is the only moment the stop shows its words and can be clicked. |

## Open Questions & Future Decisions

None at present.

## References

- `../journey-design.md`: Stops, The devices, Each stop's main object.
- `../laptop/laptop-design.md`: the first device and its resting place.
- `../flow/flow-design.md`: scrubbed stops, stretches that begin on the previous stop's screen, popups, modes.
- `../../visual-design/visual-design-design.md`: the `accent` role, popup controls, motion.
