---
parent: journey
prefix: JOURNEY-EVENT
---

# Event stop

## Context and Design Philosophy

The event stop is stop 3 of the journey and represents Devarsh's Philips Respironics internship, where Devarsh worked on a notification system (`../journey-design.md § Stops`). A notification is a small signal sent from one place to another, so the stop shows exactly that: a glowing red dot appears where the wire leaves the laptop or phone and travels down the wire toward the next device.

The red dot is the stop's main object. It pauses halfway down the wire, and while it waits it carries the Philips role's few words and can be clicked for the full story. There is no other object at this stop: the dot on the wire is the whole picture.

The event stop is a scrubbed stop (`../flow/flow-design.md § Stop kinds`): the scroll position is the playhead, and flow owns the scroll, the modes and popups.

## Where the wire runs

The wire leaves the first device from the middle of its bottom edge and runs straight down the screen to the second device. On a wide screen the laptop rests a little left of center (`../laptop/laptop-design.md § The zoom-out`), so the wire runs a little left of center too; on a tall screen the phone is centered, and so is the wire. The event stop draws the wire at that same horizontal position, so it reads as one continuous line from the laptop stop through this stop to the chat stop.

## The red dot

One red dot in the `accent` color, 28 pixels across, with a soft glow of the same color around it and a short tail that fades out behind it while it moves. The glow is what makes it read as a light rather than a flat circle. The tail's length follows the dot's speed along the wire: as the dot sets off from the pause it grows out smoothly from nothing as the visitor keeps scrolling, and as the dot slows into the pause it shrinks back to nothing, so the tail never appears or vanishes all at once. While the dot is still, the tail is gone. Nothing of the dot, its glow or its tail is drawn above the top of the wire: as it sets off, the dot emerges from under the device's bottom edge rather than glowing over the device.

## The journey of the dot

The stop's stretch begins on the laptop stop's last screen, with the device at rest, in the same way the laptop stop begins on the calendar's screen: the dot appears on the device the visitor is looking at, before anything moves.

| Progress | What happens |
|---|---|
| 0 to 0.4 | **The dot travels.** The dot appears at the top of the wire, where it leaves the middle of the device's bottom edge, and travels down the wire. The view follows the dot, so the device moves up and out of view, until the dot reaches the middle of the screen. |
| 0.4 to 0.7 | **The pause.** The dot holds still in the middle of the screen, with its floating text and its pulsing highlight ring. |
| 0.7 to 1 | **The dot continues.** The view pans on down the wire and the chat stop's device rises into view from below (`../chat/chat-design.md § The pan into the chat`). The dot travels on down the wire to meet it, slowing as it goes into the device through the middle of its top edge; at progress 1 it is inside the device, out of sight. |

Scrolling back up plays all of this in reverse, as every scrubbed stop does.

## The dot as the popup control

The dot is the event stop's popup control (`../flow/flow-design.md § Popups`): activating it opens the Philips popup. While it pauses it carries the pulsing `highlight` ring around its glow (`../../visual-design/visual-design-design.md § Clickable popup controls`). While it travels the ring is hidden, as the laptop's border is during its zoom-out.

## Floating text

Beside the paused dot, to its right on a wide screen and below it on a tall one:

- a title, **Notification System**;
- below it, in a smaller size, **Philips Respironics Internship (2021)**.

The words come from the site's content file. They fade in as the dot settles into its pause and fade out as it leaves, as the laptop's text does.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the dot paused in the middle of the wire, with its glow, ring and floating text: the moment that carries the stop's meaning.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|----------|--------|------------------------|-----------|
| What the stop shows | One glowing red dot travelling the wire, pausing halfway. | A separate object for the role in the middle of the wire; several red lights in a row. | A notification is a single signal in transit; one dot keeps the picture as simple as the idea. |
| Where the dot starts | A new dot appears at the top of the wire, at the device's bottom edge. | Today's red circle lifting off the calendar on the device's screen and becoming the dot. | The calendar stays the picture the visitor already knows; the notification is new, sent out from the device. |
| The popup control | The paused dot, with the pulsing highlight ring. | A separate button beside the dot; no popup for this stop. | Every stop after the landing page opens its role's story from its main object, and the dot is this stop's. |
| The split of the stretch | Travel 0 to 0.4, pause 0.4 to 0.7, continue 0.7 to 1. | No pause; a pause at the end of the stretch. | The pause gives the visitor time to read the text and click before the dot moves on; pausing halfway keeps the dot visibly in transit between two devices. |
| Where the stretch starts | On the laptop stop's last screen. | One screen below the laptop stop. | Starting below would slide the device away before the dot appears on it, breaking the link between the device and the dot it sends. |
| The wire's horizontal position | The middle of the first device's bottom edge, straight down. | The middle of the screen. | The wire visibly leaves the device it starts from; a wire in the screen's middle would meet the left-of-center laptop off its center. |
| The finished picture in reduced motion and without JavaScript | The paused dot. | The scene's last frame, with the dot leaving the screen. | The pause is the only moment the stop shows its words and can be clicked. |

## Open Questions & Future Decisions

None at present.

## References

- `../journey-design.md`: Stops, The devices, Each stop's main object.
- `../laptop/laptop-design.md`: the first device and its resting place.
- `../flow/flow-design.md`: scrubbed stops, stretches that begin on the previous stop's screen, popups, modes.
- `../../visual-design/visual-design-design.md`: the `accent` role, popup controls, motion.
