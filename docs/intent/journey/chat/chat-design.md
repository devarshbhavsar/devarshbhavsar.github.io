---
parent: journey
prefix: JOURNEY-CHAT
---

# Chat stop

## Context and Design Philosophy

The chat stop is stop 4 of the journey and represents Devarsh's Capital One internship, where Devarsh built live chat for car dealerships' websites (`../journey-design.md § Stops`). It is where the red notification dot arrives: the dot that left the first device reaches a second device, and the notification turns out to be a chat opening on its screen.

The chat asks the visitor's name, with Guest as the alternative. This is the journey's second required action (`../flow/flow-design.md § Hold points and gates`) and the moment the visitor's own data starts travelling: every later stop handles the name given here (`../visitor/visitor-design.md`).

The chat stop is a hold stop (`../flow/flow-design.md § Stop kinds`): the journey stops here and the scene plays at its own pace, not with the scroll. Flow owns the gate, how the visitor moves on and the popups; the visitor interface owns the name rules; this stop owns the device, the conversation and how it shows each outcome.

## The device

The second device follows the screen's shape, like the first (`../journey-design.md § The devices`): a laptop on a screen at least as wide as it is tall, a phone on a screen taller than wide, swapping on rotation without a reload. It is drawn in the same style as the first device but with a dark frame instead of a light one, so the visitor reads it as a new device rather than the first one again.

The device sits on the wire: its screen is centered on the visitor's screen, so the middle of its screen is on the wire's line across the middle of the screen (`../journey-design.md § Stops`), level with the first device. The wire is one unbroken line: it continues straight on from the event stop's wire, at the same height and width with no jog or gap where one stop ends and the next begins, into the middle of the device's left side, and leaves from the middle of its right side, on toward the buckets stop.

The device is larger than the first one at rest, because the visitor types into it: a laptop takes about 60% of the screen's width, a phone about 70% of the screen's height. Its screen shows the chat at the site's ordinary text size, not scaled down, so the field and buttons are as easy to use as any form on the page.

## The conversation

The device's screen shows one chat window filling the screen, drawn as a generic chat app, not as any real chat product: a header with "Live chat", a small agent avatar and the ⓘ badge at its right end; a column of message bubbles; and along the bottom the message field, Send, and "Continue as Guest". Everything the visitor reads or uses at this stop, apart from the floating text, is inside the device's screen.

The chat app has its own color, `teal`, the calendar app's color (`../../visual-design/visual-design-design.md § Color roles`): the header is `teal-tint` with its title in `ink` and a `teal` avatar, the visitor's bubbles and the Send button are `teal` with `surface` text, and the agent's bubbles are `surface` with `ink` text and outline. The header is kept pale so the ⓘ badge's pulsing `highlight` border stands out against it; on a dark header a blue ring is hard to see. While the name field has focus it shows it with a thick `teal` border and a `teal-tint` fill instead of the site's blue focus ring, so the field being typed in never looks like a second popup control beside the pulsing badge.

1. **The question.** The agent's bubble asks "What's your name?".
2. **The answer.** Below the bubbles, the message field (labelled for screen readers as "Your name") with a Send button, and beneath it a "Continue as Guest" button. Pressing Enter in the field sends.
3. **A name that is not accepted.** The visitor's attempt appears as their own bubble, and the agent replies with a bubble saying why (the reason the visitor interface gives: empty, characters not allowed, or too long). The field keeps what was typed so the visitor can fix it, and keeps focus. Nothing else changes.
4. **An accepted name.** The name appears as the visitor's bubble, the agent replies "Nice to meet you, {name}!", and after a short beat of about half a second, long enough to see the reply arrive, the gate completes and flow glides the visitor on to the buckets stop, while the red dot carries the answer out of the device along the wire to the first bucket (`../buckets/buckets-design.md § The visitor's data arrives`; `../flow/flow-design.md § The glide after a gate`).
5. **Guest.** A "Guest" bubble appears as the visitor's reply, the agent replies "Nice to meet you, Guest!", and the same beat and completion follow.

6. **Trying to scroll on.** A visitor who tries to scroll past the chat before answering (`../flow/flow-design.md § Hold points and gates`) gets an agent bubble saying what is needed: "Tell me your name or continue as Guest to keep going." Further tries do not stack copies of it: while it is the newest bubble, each try makes it pop again with the same squash-and-settle; once other bubbles have followed it, the next try adds it anew at the bottom. With each try the name field and the "Continue as Guest" button flash red (`accent`) with the popup controls' pulse (`../../visual-design/visual-design-design.md § Clickable popup controls`): twice, a ring grows out from a little clear of each and fades, all within about 1.5 seconds; in reduced motion a steady red ring shows briefly instead, so the two ways forward stand out at the moment they are needed.

Every bubble the visitor causes is announced to screen readers as it appears.

**The chat is finished once answered.** As soon as a name is accepted or Guest is chosen, the field, Send and "Continue as Guest" go away, and keyboard focus moves to the conversation. Nothing more can be sent, so a second click cannot add more messages, and the name stays as given for the rest of the visit.

**Coming back.** A visitor who scrolls back to the chat stop after completing it finds the finished conversation as they left it, without the field or buttons.

## The on-screen keyboard

Typing a name on a phone or tablet opens its on-screen keyboard, which covers the lower part of the screen, where the device's field sits. While the field has focus and the keyboard covers part of the screen, the stop lifts the whole picture (the device, its wire and the floating text) so that the field's middle is in the middle of the part of the screen still visible, and the conversation settles to the bottom of the chat window, so the latest bubble sits just above the field. The device's top and its header may go out of view above while the visitor types. When the keyboard closes or the field loses focus, the picture goes back to its place, the device's screen centered on the screen again. The lift eases over about a quarter of a second in full-motion mode and is immediate in reduced-motion mode. A screen with no on-screen keyboard never lifts the picture.

## The pan into the chat

The visitor reaches the chat stop in one continuous camera pan right along the wire, the mirror of how the event stop leaves the first device behind (`../event/event-design.md § The journey of the dot`). In full-motion mode the chat stop's stretch begins on the event stop's last screen, as the event stop's begins on the laptop stop's: as the visitor moves on from the dot's pause, the view keeps following the wire to the right (`../flow/flow-design.md § The sideways camera`), and the chat device comes into view from the right and comes to rest at the chat stop's hold point. The event stop steers the view through this pan (`../flow/flow-design.md § The sideways camera`), so the event stop's wire and the device move left together as one picture while the event stop's red dot stays in the middle of the screen. The device comes toward the dot, and the dot goes into it through the middle of its left side; the view eases to a stop as the device comes to rest centered, with the dot out of sight inside it. The device is drawn in front of the event stop's dot and wire, so the dot visibly goes in rather than crossing the screen.

The pan follows the scroll position like any scrubbed motion: scrolling back pans back, and the dot comes back out of the device.

**The question appears.** The first time in a page load that the chat stop comes to rest at its hold point, the agent's "What's your name?" bubble pops into the chat, with a small squash-and-settle: the notification the dot carried turns out to be the chat's first message. Until then the chat shows only its header and field; once shown, the question stays for the rest of the page load. On a laptop the field takes keyboard focus as the question appears, so the visitor can simply start typing; on a phone it does not, since focusing it would raise the on-screen keyboard over the chat before the visitor chose to type. The field and buttons work from the start: a visitor who answers before the question has appeared sees it appear at once, ahead of their answer.

## The ⓘ badge as the popup control

The device's screen is the chat itself, so clicking the device must not open a popup while the visitor types. The stop's popup control is a small round ⓘ badge at the right end of the chat window's header, inside the device's screen, where chat windows keep their info button. It carries the pulsing `highlight` border every popup control has (`../../visual-design/visual-design-design.md § Clickable popup controls`). It opens the Capital One internship popup. The device itself has no border.

## Floating text

The floating text, from the site's content file:

- a title, **Live Agent Chat Interface**;
- below it, in a smaller size, **Capital One Internship (2022)**.

The text sits below the device, centered under it, on every screen, clear of the wire on both sides of the device. It shows whenever the chat stop shows, including during the pan.

## Modes

- **Reduced-motion mode** shows the chat with the question already in it and no pan. Everything else is the same, including the gate and the beat before it completes.
- **No-script mode** shows the device with the conversation finished as Guest: the agent's question and a "Guest" reply, with no field or buttons, since nothing can be typed. The floating text and the ⓘ badge are there, and the popup opens.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| What the notification turns out to be | The dot enters the second device and becomes the chat's first message. | The dot stopping beside the device; the chat simply being there. | The dot was a notification; showing it arrive as a message ties stops 3 and 4 into one story and makes the chat feel like it reached the visitor. |
| How the visitor arrives at the chat | One camera pan: the chat stop's stretch begins on the event stop's last screen, the device comes in from the right, and the event stop's dot goes into it. | The chat stop starting a screen after the event stop, with its own dot coming in along the wire once it is reached. | A gap between the stops reads as a jump to a new page, and a second dot makes the notification two things. The pan keeps one view travelling along one wire with one dot, as from the laptop to the event stop. |
| Where the floating text sits | Below the device, on every screen. | To the right of the device; above it. | The wire enters the device on the left and leaves on the right, so text to either side would sit on it. Below matches every other stop; above would leave the larger chat device too little room on a wide screen. |
| How the second device differs | The same drawing with a dark frame. | A different model of device; a different color screen. | The journey design asks for a visibly different device. A dark frame is unmistakable at a glance while keeping both devices in one style, and the laptop/phone choice still follows the screen. |
| Device size | Larger than the first device: about 60% of the width for a laptop, 70% of the height for a phone. | The first device's resting size, with the chat scaled down. | The visitor types here. A scaled-down field and buttons would be hard to read and to tap, especially on a phone. |
| How a rejected name is shown | The attempt and the agent's reason appear as chat bubbles. | An error message under the field; shaking the field. | The stop is a chat; the agent answering is how a chat says something went wrong, and it keeps the reason readable in the conversation. |
| Focusing the field when the question appears | On a laptop, yes; on a phone, no. | Always; never. | On a laptop focus lets the visitor type at once with nothing in the way. On a phone focus raises the keyboard, which covers half the screen, including the question, before the visitor has decided to answer. |
| After an answer | The chat is finished: the field and both buttons are removed. | Keeping them so the visitor can send a new name; ignoring repeat clicks only during the beat; leaving them visible but disabled. | A chat that has said "Nice to meet you" is over. Further sends would pile up repeated messages and replies, and disabled controls would look broken. One name per visit also keeps every later stop's use of the name consistent. |
| Where the field goes while the keyboard is open | Lifted with the whole picture to the middle of the part of the screen still visible. | Left in place, under the keyboard; lifted to just above the keyboard. | In place, the visitor types into a field they cannot see. In the middle of what is left, the field is where the visitor is already looking and the latest bubble stays just above it; pressed against the keyboard, the field sits at the screen's edge. |
| The beat before the gate completes | About half a second after the agent's reply. | Completing at once; about 1 second. | The visitor sees their name answered before the page glides on, so the reply is not passed over; the reply stays readable in the conversation, so the beat only needs to let it land, and a longer wait reads as the page stalling. |
| Where the ⓘ badge sits | In the chat window's header, inside the device's screen. | On the device's corner, outside the screen. | Chat windows keep an info button in their header, so the badge reads as part of the chat; keeping it inside the screen keeps the whole stop's interaction in one place. |
| The header's color | `teal-tint`, pale, with an `ink` title. | `teal`, the chat's full color, with a white title. | The ⓘ badge's pulsing `highlight` ring sits on the header, and a blue ring all but disappears on a dark color. A pale header keeps the popup control easy to see while the teal bubbles and Send still carry the chat's color. |
| The chat's look | A generic chat window. | A copy of the chat product used at Capital One. | The site draws its own objects rather than copying real products; a generic chat reads instantly as "live chat" without imitating one. |
| No-script mode | The conversation finished as Guest, without the field. | A disabled field and buttons. | Without JavaScript nothing can be typed; a finished conversation shows what the stop is about instead of controls that do nothing. |

## References

- `../journey-design.md`: stop 4, the devices, the wire, the visitor's data.
- `../flow/flow-design.md`: hold stops, the chat gate, the glide onward, catch points, popups, modes.
- `../visitor/visitor-design.md`: the name rules and the reasons a name is not accepted.
- `../event/event-design.md`: the red dot and its travel along the wire into the device.
- `../laptop/laptop-design.md`: the first device and the wire's line.
- `../../visual-design/visual-design-design.md`: the red dot as a light, popup controls, the motion style.
