---
parent: journey
prefix: JOURNEY-CALENDAR
---

# Calendar stop

## Context and Design Philosophy

The calendar stop is the landing page: the first screen every visitor sees, and the first of the journey's stops (`../journey-design.md § Stops`). It has two jobs. It tells the visitor whose site this is, and it asks the one question the rest of the page answers: what has Devarsh worked on? It then offers the single action that starts the journey.

It does that with as little on screen as possible: a familiar digital calendar, zoomed into today, holding one event. A visitor recognizes a calendar instantly, so the screen needs no explanation, and the event's title does the work a headline would on an ordinary landing page. Everything else (Devarsh's roles, projects and numbers) comes later in the journey.

The calendar is a hold stop with a Required gate (`../flow/flow-design.md`). Flow owns the gate, the glide to the laptop stop, and the modes; this node owns what the calendar shows and how its one action behaves.

## What the screen shows

The screen is a calendar app's month view, zoomed in so **today's box fills most of the screen**. The neighboring days are cut off at the screen's edges, as if a camera had pushed into one day of the month.

| Part | What it shows |
|---|---|
| **Month heading** | Across the top of the screen: Devarsh's name and the month, in the form "Devarsh's December", for the month of the journey date. No year is shown. |
| **Day labels** | A row directly under the month heading naming the days of the week (SUN, MON, TUE …), small and in `ink-muted`, each over its column. The row stays in place whatever week today is in. |
| **The grid** | The month view of the journey date's month: seven columns, weeks starting on Sunday, with days from the neighboring months filling the first and last weeks, as calendar apps do. Where the month's weeks do not reach the screen's top or bottom (when today is in the month's first or last weeks), further weeks of the neighboring months continue the grid, so day boxes fill the screen above and below today's box. Sideways the grid ends at its Sunday and Saturday columns: when today is a Sunday or a Saturday, the space beyond that column is left empty, with the grid's edge line showing where the calendar ends. On laptop-sized screens the sidebar covers the space on the left. Each day's box carries its date number in its top-left corner; days outside the journey date's month have faded numbers. |
| **Neighboring days** | Empty boxes. A neighboring day's date number is visible whenever that corner of its box is on screen; the boxes hold nothing else. |
| **Sidebar** | On laptop-sized screens (at least 768 pixels wide), a calendar-app sidebar along the left edge, directly below the heading, beside the calendar card. It holds a small month view of the journey date's month, headed by its month and year aligned to the left, with today's number in a red circle, and a short list of links: Devarsh's resume, LinkedIn and email. The sidebar sits over the calendar rather than pushing it aside, so today's box stays centered on the screen; it is never wide enough to cover any of today's box. |
| **Today's box** | The box for the journey date (`../visitor/visitor-design.md § The visitor's data`), holding three things, top to bottom: its date number, circled in red; one event, titled "What has Devarsh worked on?"; and the "learn more" button. |

The date and month come from the visitor's journey date, so every visitor lands on their own today. The words (the heading's form, the event title, the button's label) live in the site's content file with every other piece of text. Month names are in English, like the rest of the site.

How much of the neighboring days shows depends on the screen's shape. On a wide screen, parts of the days on either side and of the weeks above and below show around today's box; on a narrow phone screen, today's box takes nearly the full width and mostly the weeks above and below show. On a short screen (less than 600 pixels tall), the sidebar shows only its links, leaving out the small month view so it fits. On a short screen, such as a phone held sideways, today's box takes a wide layout instead: its date circle, event title and "learn more" button sit side by side on one line, so the box needs little height. In every shape at least 320 pixels tall, today's box with its whole contents, and the month heading, stay fully on screen. Screens under 320 pixels tall are not supported, and the calendar's layout makes no promise there.

**In the no-script mode** (crawlers, the loader's fallback, scripts turned off; `../flow/flow-design.md § Modes`), the page is built ahead of time and cannot know the visitor's date. The calendar then shows no dates at all: the heading reads "Devarsh's calendar", no box shows a date number, today's box holds no red circle, only the event and "learn more", and the sidebar holds only its links, without the small month view. The day labels and everything else are the same.

## Look

The calendar follows the visual design's calendar-app look (`../../visual-design/visual-design-design.md § The calendar app`): a header and sidebar on the app's frame color, the month view on a white card with rounded top corners and soft gridlines, the event as a solid colored chip, and a small app icon showing today's date beside the heading. The card starts beside the sidebar on laptop-sized screens and just inside the screen's edges on phones; today's box stays centered on the screen either way, and neighboring boxes are cut off at the card's edges.

Today's date number sits in a filled circle in `accent`, the red that marks the visitor's data: this circle becomes the red notification dot that travels the wire at the event stop.

## The "learn more" button

"Learn more" is the calendar's one action and the calendar gate's control. It is visible from the first frame, never hidden behind hover or focus, and the Tab key reaches it.

Around it runs a **pulsing outline** in `highlight`, the blue that marks everything the visitor can click. The outline gently grows and fades, over and over, whenever the calendar is on screen, including when the visitor scrolls back up to it after starting the journey, since activating "learn more" again takes them to the laptop stop again. It is the same pulse that marks every clickable object (`../../visual-design/visual-design-design.md § Motion`). In reduced-motion mode the outline is shown steady instead of pulsing.

Activating the button records that the visitor has started the journey (through the visitor interface) and completes the calendar gate, which starts flow's glide to the laptop stop.

"Learn more" is built as a link to the laptop stop. With JavaScript running, activating it does the above instead of the link's jump. Without JavaScript no visitor data exists and nothing glides, so activating it takes the visitor to the laptop stop by the browser's own jump.

## What this stop gives other nodes

- **The calendar's markup to the laptop stop.** The laptop stop opens by zooming out from this exact screen to show it on a device's screen, a laptop or a phone by the screen's shape (`../journey-design.md § The devices`). The calendar is built as one component that the laptop stop can show again, smaller, so both stops draw the same calendar.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|----------|--------|------------------------|-----------|
| How far the calendar is zoomed | Today's box fills most of the screen, neighbors cut off at the edges. | The whole month grid visible, with today enlarged. | It reads as "zoomed into today" at a glance, puts the event and its button at a size that needs no hunting, and makes the laptop stop's zoom-out a larger reveal. |
| What today's box says | One event, titled "What has Devarsh worked on?". | A short line about Devarsh's interests; a job title such as "Software Engineer" above the event. | Framing the screen as a question sets up the whole journey as its answer, and "learn more" reads as opening that event. An interests line or a title would add words to the first screen without serving that story; roles appear stop by stop as the journey goes. |
| Where Devarsh's name appears | In the month heading, as "Devarsh's December". | The name as the heading with the month beneath it; the month as the heading with the name as the app's title. | It reads as one phrase, keeps the calendar looking like a calendar, and makes the whole month feel personal without a separate name line. |
| Neighboring days | Empty, showing only their date numbers, with neighboring months' weeks continuing the grid to the screen's edges. | Faint unreadable event bars; tiny entries for projects that have no stop; ending the grid at the month's last week. | Empty days keep the screen calm and the one event unmistakable. Entries for real projects would pin real work to made-up dates in the visitor's current month. A grid that stops at the month's edge leaves a blank band on tall screens when today is near the start or end of the month, which reads as a cut-off page rather than a calendar. |
| How "learn more" draws the eye | Always visible, with a pulsing outline in the highlight blue around the button only. | Hidden until the mouse or keyboard reaches today's box; always visible but quiet, growing bolder on hover; a pulsing outline around the whole of today's box. | Hiding the only action on the first screen risks visitors not finding it. A pulse on the button itself says exactly what to click, and blue keeps the site's rule that blue means "click this". |
| How long the outline stays | Whenever the calendar is on screen, also after the journey has started. | Removing it once the visitor has activated "learn more". | Activating "learn more" again works, taking the visitor back to the laptop stop, so it stays a live control and keeps the mark every control on the site carries. |
| "Learn more" without JavaScript | A link to the laptop stop. | A button that does nothing without JavaScript; hiding the button. | A control that does nothing on activation looks broken; a link keeps the no-script page moving forward with the browser's own behavior. |
| Dates in the no-script mode | No dates: the heading reads "Devarsh's calendar" and no box shows a number. | Showing the date the site was built; a fixed made-up month. | The built page cannot know the visitor's date, and the readers of this mode (mostly crawlers) gain nothing from one. A date that is wrong for the reader would look broken; showing none never is. |
| Short screens | A wide, one-line layout for today's box on short screens, with 320 pixels as the shortest supported height. | Letting the calendar stop scroll on its own; shrinking text and boxes to fit. | Short screens such as sideways phones are wide, so laying the box out sideways keeps everything visible at a normal size. Scrolling inside a hold stop would fight flow's scrolling, and shrinking would make the button small. Phones held sideways are about 360 pixels tall or more, so the floor only rules out unusual windows. |
| Day labels | A row of short day names directly under the month heading, always shown. | Labels only on the grid's first week; no labels. | With the view zoomed in, the month's first week is usually off screen, so labels attached to it would rarely show. A fixed row tells the visitor which day today is at a glance, as calendar apps do. |
| Today in the grid's first or last column | Today stays centered; the space beyond the column is left empty, with the grid's edge visible; on laptop-sized screens the sidebar covers the left side. | Sliding the grid so its edge meets the screen's edge, moving today off-center. | Today's box stays in the same place on every day of the week, and the visible edge reads as the calendar's own edge rather than a missing piece. |
| The sidebar | Always on laptop-sized screens, over the calendar on the left, holding a small month view and links to the resume, LinkedIn and email. | A sidebar only on the days whose blank space it would fill; a sidebar that pushes the grid aside; month view only, with no links; no sidebar. | A permanent sidebar makes the screen read as a real calendar app on every day. Overlaying it keeps today centered. The links give recruiters a way to reach Devarsh or open the resume from the very first screen, without waiting for the end of the journey. Phones leave it out: the space beside the grid is too narrow to hold anything. |
| No year in the heading | The month name alone. | Month and year. | The calendar always shows the visitor's own current month, so the year adds a word without adding information. |

## Open Questions & Future Decisions

### Deferred
1. **The page's main heading for crawlers and screen readers.** "Devarsh's December" is the screen's visible heading, but the page's top-level heading should probably name Devarsh plainly for search engines and assistive technology. To be settled with the Discoverability design.
2. **The resume link on phones.** The sidebar carries the resume link on laptop-sized screens; on phones it needs another home (`../journey-design.md § Open Questions & Future Decisions`).

## References

- `../journey-design.md`: Stops, the visitor's data.
- `../flow/flow-design.md`: hold stops, the calendar gate, the glide, modes.
- `../visitor/visitor-design.md`: the journey date and the started flag.
- `../../visual-design/visual-design-design.md`: the calendar app look, color roles, motion.
