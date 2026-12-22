---
parent: journey
prefix: JOURNEY-FLOW
---

# Flow

## Context and Design Philosophy

Flow is how a visitor moves through the journey. Through most of it the scroll position is the playhead: moving down plays a stop's scene forward, moving up plays it back. Each scroll gesture moves the visitor one stop, by gliding there or, in the other scroll style, by following the visitor's scrolling exactly (see *Catch points and the scroll style*). At three hold points the playhead stops and the journey waits for the visitor instead.

Two of those hold points, the calendar and the chat, require the visitor to act before the journey continues. Asking for a click at the very first screen, and again for a name, makes the visitor a participant from the start, and a visitor who has acted twice is more likely to keep engaging all the way down. This is a deliberate exception to the HLD tenet *The journey enhances; it never gates*, agreed with Devarsh (see Decisions & Alternatives). Every fact remains in the built HTML, so crawlers and readers without JavaScript still get all of it.

Flow owns movement, hold points, the three presentation modes, and how the popup every stop opens behaves. It does not own what any scene draws or what any text says.

## Stop kinds

Every stop is one of two kinds. The journey overview lists the stops in order.

| Kind | Stops | Behavior |
|---|---|---|
| **Scrubbed** | Laptop, Event, Buckets, Machine, Airport | Occupies a stretch of scroll. The stop's scene is driven by a progress value from 0 (the visitor has just reached the stop) to 1 (the visitor has scrolled through it), set from the scroll position. Scrolling up lowers the value and the scene plays backward. |
| **Hold** | Calendar, Chat, Contact | The journey stops here. The scene waits and plays its own interaction at its own pace rather than following the scroll. |

What a scrubbed stop exposes to flow: a way to render its scene at any progress value, and how much scroll its stretch should take. A scrubbed scene may hold still over part of its stretch (the laptop resting after the zoom-out, the red dot pausing halfway along the wire); that pause is part of the scene's drawing at those progress values, not a hold point, so scrolling continues through it freely. A scrubbed stop may also have its stretch begin on the previous stop's screen rather than one screen below it, so the previous stop's picture never slides away before the scene changes it (the laptop stop begins on the calendar's screen, the event stop on the laptop's).

Each stop names its **finished picture**, the one picture that shows it in reduced motion and without JavaScript. For most stops it is the state the scene ends in; a stop whose meaning lives in a pause names the pause (the event stop's paused dot). What a hold stop exposes: its interaction, and a signal that the visitor has completed it.

## Hold points and gates

| Hold point | Gate | Completed when | Then |
|---|---|---|---|
| Calendar (landing) | Required | The visitor activates "learn more". | Flow smoothly scrolls the visitor through the laptop stop's zoom-out to where the device settles. |
| Chat | Required | The visitor submits an accepted name or chooses Guest, and the chat stop has shown its reply (`chat/chat-design.md § The conversation`). | The visitor may scroll on; the scroll-to-continue pill appears (see *The scroll-to-continue pill*). Nothing moves until the visitor does. |
| Contact | None (the end) | Not applicable. | The page ends. The visitor's ways onward are the LinkedIn and email links. |

While a required gate is not yet completed, the visitor cannot scroll past that hold point by any means: wheel, trackpad, touch, keyboard or scrollbar. Keyboard focus follows the same rule: the Tab key reaches the gate's own controls ("learn more"; the name field, its submit control and Guest) and does not move focus to anything past the uncompleted gate.

**Saying why at the chat gate.** A visitor held at the uncompleted chat gate who tries to scroll on would otherwise see nothing happen. When the visitor starts a downward scroll (a wheel or trackpad gesture, a touch drag or a scrolling key press) while at the chat stop's hold point with its gate not yet completed, flow tells the chat stop, and the chat stop says in its own way what the visitor needs to do (`chat/chat-design.md § The conversation`). It is told once per gesture, not for every event a gesture is made of. The calendar gate needs no such message: its "learn more" already pulses as the one thing to do.

Two ways of reaching content stay open past an uncompleted gate, because the facts are meant to be available to anyone looking for them:

- **Find in page.** The browser's find-in-page can locate and scroll to text past a gate. A visitor who lands past an uncompleted gate this way can scroll freely from there: the gate counts as completed for scrolling, and the visitor's data is left as it is (a visitor who skipped the chat this way reads as Guest).
- **Screen readers.** A screen reader can read the content past a gate.

**The gate setting.** Each hold point's gate is a single setting with two values:

- **Required**: the behavior above.
- **Scroll past**: scrolling beyond the hold point is allowed and counts as the default choice. For the chat stop, scrolling past means continuing as Guest. For the calendar stop, scrolling past means starting the journey. Because the visitor is already scrolling, completing a gate this way does not start the glide to the next stop.

Both gates ship as Required. Changing one is a change to that setting alone, with no change to any stop's scene.

**The glide after the calendar gate.** Activating "learn more" is the one time the page moves on by itself: the visitor has just asked to see what Devarsh has worked on, so the journey starts at once. The glide lands on the laptop stop's landing point, where its device settles (`laptop/laptop-design.md § The zoom-out`), so it plays the zoom-out rather than only arriving before it; it takes about 1.5 seconds, long enough for the motion to read as motion. If the visitor scrolls while flow is gliding, the scroll style decides what happens: in Scrub the visitor's scroll takes over and the glide stops where it is; in Step the gesture redirects the glide as it redirects any Step glide (see *Catch points and the scroll style*).

**Once completed, a gate stays completed** for the rest of the page load. A visitor who scrolls back up past the calendar or chat can scroll down again freely; its hold point stays a catch point, like every stop's (see *Catch points*). A visitor who scrolls back to the chat stop can change their name; the new name replaces the old one, every later stop shows the new name from then on, and flow moves the visitor on to the buckets stop again, exactly as it did the first time.

## Catch points and the scroll style

In full motion, one scroll gesture moves the visitor exactly one stop. Every stop has one **catch point**, the scroll position where it shows its finished picture:

- a hold stop's catch point is its hold point;
- a scrubbed stop's catch point is the progress where its scene holds still on its finished picture: for the laptop stop, 0.6, where the device settles (`laptop/laptop-design.md § The zoom-out`); for the event stop, 0.55, the middle of the dot's pause (`event/event-design.md`). A scrubbed stop whose design names no such point is caught at its start.

**The scroll style.** How a gesture reaches the next catch point is a single setting with two values:

- **Step**: a deliberate scroll gesture glides the visitor to the next catch point in its direction, playing the scene between at a set pace, and the rest of that gesture moves nothing. A gesture counts as deliberate once its input has added up to 12 pixels in one direction, which a swipe reaches within its first few hundredths of a second; smaller input moves nothing, so a resting finger's jitter does not set off a glide. The glide starts at once, fast, and slows into the catch point, so it reads as the swipe carrying on; it takes about 1.2 seconds, long enough for the scene's motion to read as motion. A new gesture during a glide, in the same direction, sends the glide on to the catch point after the one it was heading for, so two quick swipes move two stops; a new gesture in the other direction turns the glide around, toward the next catch point that way. The visitor's own scrolling never moves the page directly, so a scene cannot be scrubbed slowly.
- **Scrub**: the visitor's scrolling moves the page directly, and the scene follows at exactly their pace. A gesture that would carry the scroll position past a catch point stops exactly on it, and whatever is left of that gesture moves nothing; scrolling on takes a new gesture, which can again go at most to the next catch point. Within one stop the visitor scrolls freely, so a scene can be scrubbed slowly back and forth, but a short swipe can stop between two catch points.

The site ships with Step. Changing it is a change to that setting alone, with no change to any stop's scene. Both styles work the same scrolling up, toward the previous stop's catch point, and neither moves past an uncompleted gate.

What counts as one gesture:

- **Wheel and trackpad**: a run of wheel input with no gap of 80 milliseconds or more. A trackpad swipe arrives as a short burst of uneven finger steps followed by a smooth coast of momentum that fades over a second or more, with gaps between steps that grow only to about 66 milliseconds at the very end of the coast. When the visitor's finger lands again during the coast, the coast stops dead and the new swipe begins after a gap of about 100 milliseconds. A gap of 80 milliseconds sits between the two, so one swipe with its whole coast is one gesture, and a quick second swipe is a new one. Wheel input that reverses direction always starts a new gesture, however soon it comes: momentum never changes direction, and a visitor swiping back the other way can do so within 40 milliseconds of the first swipe's coast. In Step, once a gesture's glide has finished, a step at least twice as strong as the one before it and at least 4 pixels, in the same direction, also starts a new gesture: a coast only weakens, so a jump in strength is the visitor swiping again. Without this, a second swipe started while the first was still coasting would merge into it and keep the gesture going, so the visitor would have to wait out that second swipe's coast too before swiping again.
- **Touch**: one finger-down to finger-up, plus the momentum that follows it.
- **Keyboard**: one press of a scrolling key (the arrow keys, Page Up, Page Down, Space, Home, End), including its repeats while held. In Step, any one press counts as deliberate.

Dragging the scrollbar moves the page directly in both styles: it is a deliberate jump to a place in the page. Flow's own glide after the calendar gate is not caught either, and neither is find in page.

## The scroll-to-continue pill

Apart from the calendar's "learn more", the page moves only when the visitor moves it. So that a visitor resting on a stop always knows how to go on, a small floating pill reading "Scroll to continue", with a downward chevron inside it beneath the words, appears centered at the bottom of the screen whenever the scroll position has rested on a catch point for a moment (about 0.4 seconds), and goes as soon as the page moves off it. The pill is light: `surface`, slightly see-through (about 85% opaque) so the stop shows faintly through it, with a thin `ink` outline and its text and gently bobbing chevron in `ink`. It reads clearly over any stop without becoming the darkest thing on screen.

It does not appear where it would be wrong or redundant: on the calendar, whose pulsing "learn more" is already the one thing to do; on the chat stop until the visitor has answered, since the chat says what it needs (`chat/chat-design.md § The conversation`); and on the contact stop, where the page ends. After the chat is answered it appears there like anywhere else.

The pill is also a button: activating it (click, tap, or Enter or Space when focused) glides to the next catch point exactly as one Step gesture does, so a visitor who would rather click than scroll can.

It belongs to full-motion mode only. In reduced-motion mode the page scrolls as an ordinary page with no catch points to rest on, and in no-script mode nothing moves at all.

## Presentation modes

Flow picks one of three modes when the page loads, and keeps it until the page is reloaded: a visitor who changes their device's motion setting mid-visit gets the new mode on their next load.

| Mode | When | Movement | Scenes | Gates |
|---|---|---|---|---|
| **Full motion** | JavaScript runs and the visitor has not asked to reduce motion. | Scrubbed stops follow the scroll position; each scroll gesture moves one stop, as the scroll style sets; hold points stop it; completing a gate smoothly scrolls to the next stop. | Animated. | Required gates apply. |
| **Reduced motion** | JavaScript runs and the visitor's device asks for reduced motion. | Ordinary page scrolling, with no scroll-driven animation and no catch points. Completing a gate moves the visitor to the next stop without a smooth scroll. | Each stop shows its finished picture (see *Stop kinds*). | Required gates apply, exactly as in full motion. |
| **No script** | JavaScript does not run (including most crawlers), or the loader has given way to it (see *Loading*). | An ordinary document. | Each stop shows its finished picture. | None: there is nothing to click, so every stop and its text are present in order, with the visitor shown as Guest. |

In every mode, all of a stop's text, including its popup, is present in the built HTML. The modes differ only in what is visible and how the visitor moves, never in which facts the page contains.

## Resizing

When the window is resized or a phone is rotated, flow recomputes each scrubbed stop's stretch of scroll and keeps the visitor at the same point in the journey: the same stop, at the same progress value.

## Popups

Each stop's visible text is a few words floating beside its main object, as the HLD's *short text on the surface* tenet requires. The full story of the role a stop represents sits in a popup, opened only when the visitor deliberately activates the stop's popup control: the stop's main object, or on the chat stop the ⓘ badge in the chat on the device's screen (see the journey overview). The popup control is a real button: reachable with the Tab key and named for screen readers by the role it opens.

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
| The scroll position is the playhead for scrubbed stops; hold points stop it. | Scroll triggers each scene, which then plays at its own pace; one stop per screen with next/back buttons. | Tying every scene to the scroll position makes the journey one continuous path with reversing built in, whichever scroll style moves it. Interactive stops are the place where following the scroll breaks down (the scroll would keep moving while the visitor types), so those become hold points. |
| The calendar and chat gates are Required: the visitor must act to continue. This is an agreed exception to the HLD tenet *The journey enhances; it never gates*. | Scroll past, where scrolling beyond the hold point takes the default choice. | Requiring an interaction at the first screen and again for a name makes the visitor a participant early, which makes them more likely to keep interacting through the rest of the journey. The facts stay available without the gates: all text is in the HTML, and the no-script mode has no gates. The gate setting keeps Scroll past a one-setting change. |
| Required gates also apply in reduced motion. | Dropping the gates when motion is reduced. | Reduced motion is about animation, not participation; the visitor's experience of the journey stays the same apart from movement. |
| In full motion, one scroll gesture moves one stop, to the next stop's catch point. | Free scrolling, where one hard flick can fly through several stops and a soft one stops anywhere; snapping to whole screens. | A flick that skips stops shows the visitor half-played scenes and lands them somewhere unexplained, and a scene left half-played by a short swipe looks broken. Moving one stop per gesture makes each stop's finished picture a place the visitor reliably arrives. It slows a visitor who wants to skim, which the HLD tenet *The journey enhances; it never gates* leans against; it is agreed with Devarsh, and every fact stays readable without it (reduced motion and no script have no catch points, and all text is in the HTML). |
| The scroll style ships as Step: a swipe glides to the next stop. | Scrub, where scrolling drives the scene directly and catch points only stop a gesture that would go too far. | With Scrub, a stop's scene is often longer than one ordinary swipe, so reaching the next stop takes several swipes, each stopping partway through the scene. Step makes it one swipe per stop, at the cost of scrubbing a scene slowly. Keeping Scrub as the other value of one setting makes switching back a one-setting change if Step does not feel right. |
| A Step gesture counts once its input adds up to 12 pixels, and a Step glide starts fast, slows into the stop, and takes about 1.2 seconds. | Gliding on the first wheel event; waiting for 40 pixels; a glide that eases in like the one after the calendar gate. | A resting finger sends a pixel or two, which should not set off a glide, while a real swipe passes 12 pixels within about 20 milliseconds, so the glide starts with the swipe. Starting fast continues the swipe's own speed; a slow start reads as lag. 1.2 seconds lets the motion read while keeping a visitor who swipes repeatedly from waiting on each stop. |
| Gestures move one stop in both directions and with the keyboard, but the scrollbar moves freely. | Only downward; catching scrollbar drags too. | Scrolling up should feel the same as scrolling down. The keyboard's scrolling keys are the keyboard visitor's scroll gesture; dragging the scrollbar is a deliberate jump to a chosen place, and catching it would fight the visitor. |
| A wheel gesture ends at a gap of 80 milliseconds or more in wheel input, or when the input reverses direction. | A 0.2-second pause; a pause plus reading a jump in strength inside the momentum as a new swipe. | Recorded Mac trackpad swipes show gaps of at most about 66 milliseconds inside one swipe and its coast, and about 100 milliseconds when a finger lands again to swipe anew; 80 milliseconds separates them. A 0.2-second pause merges a quick second swipe into the first. Reading jumps in strength misfires on the uneven finger steps at the start of every swipe, turning one swipe into two. Quick swipes back and forth reverse within 36 to 49 milliseconds of the previous coast, under any gap that keeps one swipe whole, but momentum never reverses, so a reversal is always a new swipe. Recorded sets of swipes are kept as tests. |
| In Step, after a gesture's glide has finished, a step at least twice as strong as the one before (and at least 4 pixels) starts a new gesture. | Gaps and reversals alone; reading jumps in strength at any time. | A swipe started during the previous one's coast, without a clear gap, would otherwise merge into it, so starting a swipe too early would push back when the next one counts. Reading jumps only once the glide has finished keeps them away from the uneven finger steps at the start of every swipe, which read as jumps and made one swipe count as two. |
| Only the calendar gate moves the visitor by itself; after the chat, the visitor scrolls on. | Gliding to the next stop after every completed gate. | "Learn more" is itself the visitor asking to go, so the zoom-out plays at once. After typing a name, being carried off by the page is abrupt; the visitor stays in control and the pill says how to continue. |
| A "Scroll to continue" pill at rest on every catch point except the calendar's, the unanswered chat's and the contact stop's; activating it glides one stop. | A hint shown only after the chat; a pill that is a hint but not a button; a hint shown only after the visitor has been idle for a while. | Every resting point is a moment the visitor may not know the page goes on. Making it a button serves visitors who would rather click than scroll, and gliding exactly one stop keeps it the same as a swipe. The calendar and the unanswered chat have their own one thing to do, and the contact stop is the end. |
| No pill in reduced-motion or no-script mode. | The pill in every mode. | Without catch points there is no resting point to show it at, and an ordinary scrolling page needs no instruction. |
| Reduced motion has no catch points and no Step glides. | Catching or stepping in every mode with JavaScript. | Reduced motion promises ordinary page scrolling. |
| The journey is hidden behind a loader until flow is ready, aiming for 2.5 seconds and falling back to the no-script mode at 8 seconds. | Showing the no-script page while JavaScript loads, then returning the visitor to the calendar once flow is ready. | Showing a page and then pulling the visitor back to the top is jarring, and a visitor could scroll past a gate before it exists. A loader keeps the first thing they interact with the real journey. The pre-paint marker keeps the loader away from visitors and crawlers without JavaScript, and the 8-second limit means a failed script costs a visitor the animation, never the content. 2.5 seconds is the readiness target rather than the limit, because falling back that early would send many visitors on slow mobile connections to the no-script mode. |
| The full story of each role opens in a centered popup from the stop's main object, except on the chat stop, where an ⓘ badge in the chat on the device's screen opens it. | A details panel opened from a separate "Details" control; a speech-bubble card beside the object that stays open while the page scrolls. | Making the main object itself the control keeps the scene uncluttered and gives the visitor one obvious thing to click per stop. A centered card with the page dimmed is the most readable for a full role description, especially on phones, and pausing the page while it is open means it never has to chase a moving scene. The chat device's screen holds the name field and buttons, so making the whole device the control would open the popup while the visitor types; a badge in the chat's header, where chat windows keep their info button, was chosen over making only the device's frame clickable, which is a thin target on small screens. |
| The presentation mode is chosen at load and kept until reload. | Switching modes immediately when the device's motion setting changes. | Changing the motion setting mid-visit is rare, and switching modes live would mean rebuilding every scene's state on the spot. A reload applies it. |
| A reload starts over, remembering nothing. | Remembering the visitor's name and progress on their own device. | Keeps the journey simple and nothing about the visitor stored, even locally. Remembering on the device can be added later behind the visitor interface without changing flow's movement model. |

## Open Questions & Future Decisions

- **Progress indicator.** Whether the journey shows how far along the visitor is (for example "stop 3 of 7").
- **Links to individual stops.** Whether each stop has its own shareable link. A link into a stop past a gate would need a rule for the uncompleted gates before it.

## References

- `docs/high-level-design.md`: Tenets (*Short text on the surface*, *The journey enhances; it never gates*).
- `docs/intent/journey/journey-design.md`: the stops, their order, and what every stop provides.
