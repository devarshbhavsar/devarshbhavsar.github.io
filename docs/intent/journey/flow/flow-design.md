---
parent: journey
prefix: JOURNEY-FLOW
---

# Flow

## Context and Design Philosophy

Flow is how a visitor moves through the journey. Through most of it the visitor's scroll position is the playhead: scrolling down plays a stop's scene forward, scrolling up plays it back, at exactly the visitor's pace. At three hold points the playhead stops and the journey waits for the visitor instead.

Two of those hold points, the calendar and the chat, require the visitor to act before the journey continues. Asking for a click at the very first screen, and again for a name, makes the visitor a participant from the start, and a visitor who has acted twice is more likely to keep engaging all the way down. This is a deliberate exception to the HLD tenet *The journey enhances; it never gates*, agreed with Devarsh (see Decisions & Alternatives). Every fact remains in the built HTML, so crawlers and readers without JavaScript still get all of it.

Flow owns movement, hold points, the three presentation modes, and how the popup every stop opens behaves. It does not own what any scene draws or what any text says.

## Stop kinds

Every stop is one of two kinds. The journey overview lists the stops in order.

| Kind | Stops | Behavior |
|---|---|---|
| **Scrubbed** | Laptop, Event, Buckets, Machine, Airport | Occupies a stretch of scroll. The stop's scene is driven by a progress value from 0 (the visitor has just reached the stop) to 1 (the visitor has scrolled through it), set from the scroll position. Scrolling up lowers the value and the scene plays backward. |
| **Hold** | Calendar, Chat, Contact | The journey stops here. The scene waits and plays its own interaction at its own pace rather than following the scroll. |

What a scrubbed stop exposes to flow: a way to render its scene at any progress value, and how much scroll its stretch should take. A scrubbed scene may hold still over part of its stretch (the laptop resting after the zoom-out, the red dot pausing halfway along the wire); that pause is part of the scene's drawing at those progress values, not a hold point, so scrolling continues through it freely. What a hold stop exposes: its interaction, and a signal that the visitor has completed it.

## Hold points and gates

| Hold point | Gate | Completed when | Then |
|---|---|---|---|
| Calendar (landing) | Required | The visitor activates "learn more". | Flow smoothly scrolls the visitor through the laptop stop's zoom-out to where the device settles. |
| Chat | Required | The visitor submits a name or chooses Guest. | Flow smoothly scrolls the visitor to the start of the buckets stop. |
| Contact | None (the end) | Not applicable. | The page ends. The visitor's ways onward are the LinkedIn and email links. |

While a required gate is not yet completed, the visitor cannot scroll past that hold point by any means: wheel, trackpad, touch, keyboard or scrollbar. Keyboard focus follows the same rule: the Tab key reaches the gate's own controls ("learn more"; the name field, its submit control and Guest) and does not move focus to anything past the uncompleted gate.

Two ways of reaching content stay open past an uncompleted gate, because the facts are meant to be available to anyone looking for them:

- **Find in page.** The browser's find-in-page can locate and scroll to text past a gate. A visitor who lands past an uncompleted gate this way can scroll freely from there: the gate counts as completed for scrolling, and the visitor's data is left as it is (a visitor who skipped the chat this way reads as Guest).
- **Screen readers.** A screen reader can read the content past a gate.

**The gate setting.** Each hold point's gate is a single setting with two values:

- **Required**: the behavior above.
- **Scroll past**: scrolling beyond the hold point is allowed and counts as the default choice. For the chat stop, scrolling past means continuing as Guest. For the calendar stop, scrolling past means starting the journey. Because the visitor is already scrolling, completing a gate this way does not start the glide to the next stop.

Both gates ship as Required. Changing one is a change to that setting alone, with no change to any stop's scene.

**The glide after a gate.** The glide lands on the next stop's landing point: its start, unless the stop names a later point. The laptop stop names the point where its device settles (`laptop/laptop-design.md § The zoom-out`), so completing the calendar gate plays the zoom-out rather than only arriving before it. A glide to a stop's start takes about 0.7 seconds; a glide that plays a stop's motion takes about 1.5 seconds, long enough for the motion to read as motion. If the visitor scrolls while flow is gliding, the visitor's scroll takes over and the glide stops where it is.

**Once completed, a gate stays completed** for the rest of the page load. A visitor who scrolls back up past the calendar or chat can scroll down again freely. A visitor who scrolls back to the chat stop can change their name; the new name replaces the old one, every later stop shows the new name from then on, and flow moves the visitor on to the buckets stop again, exactly as it did the first time.

## Presentation modes

Flow picks one of three modes when the page loads, and keeps it until the page is reloaded: a visitor who changes their device's motion setting mid-visit gets the new mode on their next load.

| Mode | When | Movement | Scenes | Gates |
|---|---|---|---|---|
| **Full motion** | JavaScript runs and the visitor has not asked to reduce motion. | Scrubbed stops follow the scroll; hold points stop it; completing a gate smoothly scrolls to the next stop. | Animated. | Required gates apply. |
| **Reduced motion** | JavaScript runs and the visitor's device asks for reduced motion. | Ordinary page scrolling, with no scroll-driven animation. Completing a gate moves the visitor to the next stop without a smooth scroll. | Each stop shows its finished picture: the state its scene ends in. | Required gates apply, exactly as in full motion. |
| **No script** | JavaScript does not run (including most crawlers), or the loader has given way to it (see *Loading*). | An ordinary document. | Each stop shows its finished picture. | None: there is nothing to click, so every stop and its text are present in order, with the visitor shown as Guest. |

In every mode, all of a stop's text, including its popup, is present in the built HTML. The modes differ only in what is visible and how the visitor moves, never in which facts the page contains.

## Resizing

When the window is resized or a phone is rotated, flow recomputes each scrubbed stop's stretch of scroll and keeps the visitor at the same point in the journey: the same stop, at the same progress value.

## Popups

Each stop's visible text is a few words floating beside its main object, as the HLD's *short text on the surface* tenet requires. The full story of the role a stop represents sits in a popup, opened only when the visitor deliberately activates the stop's popup control: the stop's main object, or on the chat stop the ⓘ badge on the phone (see the journey overview). The popup control is a real button: reachable with the Tab key and named for screen readers by the role it opens.

While a popup is open:

- It is a card in the middle of the screen with the rest of the page dimmed behind it.
- The page does not scroll, and the scroll position and every stop's progress value stay exactly as they were.
- Keyboard focus stays inside the popup.

The popup closes when the visitor activates its close control, presses Escape, or clicks outside the card. On closing, focus returns to the popup control that opened it, and the page is exactly where it was.

Popups work in every mode, including no-script: they are built on the browser's own popover, which a button opens and closes without JavaScript, so a visitor or crawler without JavaScript still finds each popup closed until they open it. Popup contents come from content data, owned by the Content design. How main objects, popups and the dimmed page look is owned by the visual design.

## Loading

When JavaScript can run, the journey stays hidden behind a loader until flow is ready to run it, so the visitor never sees or scrolls a half-ready page. A small script that runs before the page first paints marks the page as script-capable; the loader shows only on script-capable pages, so a visitor or crawler without JavaScript never sees it and gets the no-script mode directly. Flow is built to be ready within 2.5 seconds of the page starting to load, the threshold Google uses for a page's main content appearing quickly, which the HLD's Lighthouse target measures. If flow is not ready within 8 seconds, or its script fails to load, the loader gives way to the no-script mode so the visitor is never left at a loader. Once that happens the page stays in the no-script mode until it is reloaded, even if flow becomes ready later, so the page never changes under a visitor who has started reading. What the loader looks like is owned by the visual design system.

## Reloading

Loading or reloading the page always starts the journey from the calendar stop, scrolled to the top, with every gate uncompleted and no name set, even when the browser would otherwise restore the previous scroll position. Nothing about a previous visit is remembered.

## Decisions & Alternatives

| Decision | Alternatives considered | Rationale |
|---|---|---|
| The scroll position is the playhead for scrubbed stops; hold points stop it. | Scroll triggers each scene, which then plays at its own pace; one stop per screen with snapping and next/back buttons. | A scroll-driven playhead makes the journey feel like one continuous path the visitor controls, with reversing built in. Interactive stops are the place where following the scroll breaks down (the scroll would keep moving while the visitor types), so those become hold points. |
| The calendar and chat gates are Required: the visitor must act to continue. This is an agreed exception to the HLD tenet *The journey enhances; it never gates*. | Scroll past, where scrolling beyond the hold point takes the default choice. | Requiring an interaction at the first screen and again for a name makes the visitor a participant early, which makes them more likely to keep interacting through the rest of the journey. The facts stay available without the gates: all text is in the HTML, and the no-script mode has no gates. The gate setting keeps Scroll past a one-setting change. |
| Required gates also apply in reduced motion. | Dropping the gates when motion is reduced. | Reduced motion is about animation, not participation; the visitor's experience of the journey stays the same apart from movement. |
| The journey is hidden behind a loader until flow is ready, aiming for 2.5 seconds and falling back to the no-script mode at 8 seconds. | Showing the no-script page while JavaScript loads, then returning the visitor to the calendar once flow is ready. | Showing a page and then pulling the visitor back to the top is jarring, and a visitor could scroll past a gate before it exists. A loader keeps the first thing they interact with the real journey. The pre-paint marker keeps the loader away from visitors and crawlers without JavaScript, and the 8-second limit means a failed script costs a visitor the animation, never the content. 2.5 seconds is the readiness target rather than the limit, because falling back that early would send many visitors on slow mobile connections to the no-script mode. |
| The full story of each role opens in a centered popup from the stop's main object, except on the chat stop, where an ⓘ badge on the chat device opens it. | A details panel opened from a separate "Details" control; a speech-bubble card beside the object that stays open while the page scrolls. | Making the main object itself the control keeps the scene uncluttered and gives the visitor one obvious thing to click per stop. A centered card with the page dimmed is the most readable for a full role description, especially on phones, and pausing the page while it is open means it never has to chase a moving scene. The chat device's screen holds the name field and buttons, so making the whole device the control would open the popup while the visitor types; a corner badge was chosen over making only the device's frame clickable, which is a thin target on small screens. |
| The presentation mode is chosen at load and kept until reload. | Switching modes immediately when the device's motion setting changes. | Changing the motion setting mid-visit is rare, and switching modes live would mean rebuilding every scene's state on the spot. A reload applies it. |
| A reload starts over, remembering nothing. | Remembering the visitor's name and progress on their own device. | Keeps the journey simple and nothing about the visitor stored, even locally. Remembering on the device can be added later behind the visitor interface without changing flow's movement model. |

## Open Questions & Future Decisions

- **Progress indicator.** Whether the journey shows how far along the visitor is (for example "stop 3 of 7").
- **Links to individual stops.** Whether each stop has its own shareable link. A link into a stop past a gate would need a rule for the uncompleted gates before it.

## References

- `docs/high-level-design.md`: Tenets (*Short text on the surface*, *The journey enhances; it never gates*).
- `docs/intent/journey/journey-design.md`: the stops, their order, and what every stop provides.
