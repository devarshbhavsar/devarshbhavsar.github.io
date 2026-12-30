---
parent: high-level-design
prefix: VISUAL
---

# Visual Design

## Context and Design Philosophy

The site has two looks that share one set of colors and one outline:

- **The landing calendar** is a crisp digital calendar app, of the site's own design.
- **Everything else** is a world of animated cartoon objects sitting on the wire: the two devices (laptops or phones, by screen shape; `../journey/journey-design.md § The devices`), the red notification dot, the S3 buckets, the processing machine, the boarding pass and the construction sign. The chat device differs from the first device in color or model, so the two never read as the same object.

The cartoon style is a clean, children's-book drawing style: even dark outlines, flat muted fills, a three-quarter view, and just enough detail for an object to be unmistakable. Against those calm, mostly neutral objects, two strong colors carry meaning: a bright red marks the visitor's data travelling the journey, and a strong blue marks the objects the visitor can click.

The HLD goal *a visitor would not guess the design came from a template or an AI generator* rules out the usual signs of generated design: purple-to-blue gradients, frosted glass, glowing particles on dark backgrounds, flat "corporate" people illustrations, emoji used as icons, and floating 3D blobs.

## The screen

Sizes and positions across the site are given as shares of the screen: a stop's main object at 46% of its width, text centered on it, the wire running edge to edge. "The screen" is the part of the browser window the page is drawn in, beside the window's scrollbar where it takes room. On Windows and Linux desktops the page scrollbar is a strip about 15 pixels wide at the right; on macOS and phones it floats over the page and takes none. The page keeps its scrollbar, since dragging it is a way to move through the journey (`../journey/flow/flow-design.md`), so on a desktop with a strip the screen is that much narrower than the window, and every share is taken of the narrower width.

In CSS, the `--vw` property holds one percent of the screen's width, set by the page's script from the root element's client width and kept current on resize; without the script it falls back to `1vw`. Styles size against `--vw`, never against the `vw` unit itself, which counts the scrollbar's strip as part of the width.

## The cartoon style

Every cartoon object follows these rules:

| Rule | What it means |
|---|---|
| **Outline** | One even line weight around every shape and inner part, in the ink color, with rounded joins and corners. Inner details (keys, slots, seams) use the same line, thinner. |
| **Fill** | Flat color only, from the palette below. No gradients, textures, glows or drop shadows. The one exception is the red dot (see *The red dot* below). |
| **Shade** | At most one darker tone for faces turned away from the viewer (a laptop's edge, a bucket's side). |
| **Angle** | A three-quarter view, slightly from above, consistent across objects so they sit on the same imaginary table. |
| **Detail** | Enough to recognize the real thing at a glance (a laptop's individual keys and ports, a bucket's rim and band), and no more. |
| **Color use** | Bodies in the neutral fills; screens and glass in the screen tint; the accent red only on the visitor's data; the highlight blue only on clickable objects. |

The style reference is a stock cartoon laptop (see References). It is a guide to line, fill and level of detail only; every drawing on the site is the site's own.

## Color roles

Every color on the site is a named role, defined once in a single tokens file. Stops, illustrations and components use roles only, never raw color values. The site ships light only; a dark version would be a second set of values for the same roles, with no change to any stop or drawing.

| Role | Light value | Used for |
|---|---|---|
| `background` | `#FBFAF7` | The page. |
| `ink` | `#2B2B2B` | Outlines, the wire, primary text. |
| `ink-muted` | `#5E5E5E` | Secondary text. |
| `body` | `#E7E4DE` | Main bodies of objects (laptop, phone, machine casing). |
| `detail` | `#BFC3C6` | Secondary parts (keys, trackpad, panels). |
| `shade` | `#A3A8AC` | Faces turned away from the viewer. |
| `dark` | `#4A4A4A` | Bezels and dark parts. |
| `screen` | `#D7ECF6` | Screens, glass, the calendar app's selected areas. |
| `accent` | `#E5322D` | The circle around today's date on the calendar, the red notification dot it becomes, the visitor's data in transit (the files' top lines, the lineage map's rings around the places holding the name, the name in the machine's window before it is masked, and the machine's lamps as they take it in), and the brief flash around the chat's name field and "Continue as Guest" when the visitor tries to move on without answering, and nothing else. |
| `highlight` | `#1F6FEB` | The pulsing ring (a steady border in reduced motion) marking a popup control and the calendar's "learn more", and the focus ring, except on the chat's name field, which shows focus in `teal`. |
| `signal` | `#F5C518` | The construction sign's stripes, board and small "UNDER construction" sign, and nothing else. |
| `cone` | `#EE7D22` | The traffic cones at the construction sign, and nothing else. |
| `backdrop` | `ink` at 50% opacity | The dimmed page behind an open popup. |
| `chrome` | `#EEEBE4` | The calendar app's frame: its header and sidebar. |
| `surface` | `#FFFFFF` | The calendar app's panels: the calendar card and the sidebar's month view; text on the event chip and on filled buttons. |
| `rule` | `#E2DED6` | The calendar's soft gridlines. |
| `teal` | `#2E7D6B` | The two drawn apps' own color. Calendar items: the event chip, the app icon, and one link marker. The chat app on the chat stop's device: its avatar, the visitor's bubbles, the Send button, and the border of the name field while it has focus. |
| `teal-tint` | `#E4F1EC` | The chat app's header, and the inside of its name field while it has focus. |
| `violet` | `#6D5BD0` | Calendar items: one link marker. |

## The wire

A single line in `ink`, 6 pixels wide, twice the weight of object outlines so it reads as the path through the journey rather than part of any one object, runs through the whole journey and connects each stop's main object to the next. The red notification dot and, later, the visitor's data travel along it. Where the wire enters or leaves an object it attaches like a cable (to the side of a laptop or phone, the bucket, the machine's intake).

## Clickable popup controls

Each stop's popup control (its main object, or on the chat stop the ⓘ badge in the chat on the device's screen) opens that stop's popup. In full-motion mode it is marked only by a pulse: every two seconds a ring in `highlight` grows out from a line standing a little clear of the object, spreads a short way and fades out, like a pulse button, so the marker never presses against the drawing and nothing about the object's own outline changes. The laptop and the boarding pass, the largest objects, start their pulse further out, so it stays clearly apart from them. Each stop's floating text sits below the pulse's furthest reach, so the ring never runs into the words. In reduced-motion mode, and without JavaScript, a steady thick border in `highlight` stands in the same place instead, since without the pulse nothing else would mark the control.

The calendar's "learn more" button, the journey's first action, carries the same marker whenever the calendar is on screen (see `../journey/calendar/calendar-design.md`).

## Floating text

A stop's visible text is a few words placed near its main object, never covering it: the role and company, and at most one short line. The contact stop has none: its main object is a sign, and its words are written on it (`../journey/contact/contact-design.md § The sign`). Floating text uses the sans typeface in `ink`, with secondary words in `ink-muted`.

## Popups

A popup is a card in the middle of the screen, in `background` with an `ink` outline in the same weight as the cartoon objects, so it reads as part of the same world. The page behind is dimmed with `backdrop`. The card has a visible close control in its top corner. On phones it fills most of the screen width with comfortable margins. Inside, the title is bold in `ink`; the story below it (`../content/content-design.md § Popup stories`) is set in the sans at body size in `ink`, its results as a bulleted list, and the "Built with" label bold, followed by the tools in `ink-muted`.

## Typography

| Use | Typeface |
|---|---|
| Floating text, popups, the calendar app, the chat | **Figtree**, a friendly geometric sans whose rounded forms match the cartoon outlines. |
| Data: the masked name, file names, the boarding pass's printed fields | **JetBrains Mono**, a clear monospace. |

Both are free, open-licence fonts, served from the site itself rather than a font service, so pages load fast and no visitor request goes to a third party.

## Motion

Cartoon objects move with gentle, physical character: a slight squash when something lands, a slight stretch when it starts moving, small overshoots that settle. Motion is never decorative looping; things move because the journey moves them. Two loops are the exception. The highlight pulse marks what can be clicked: the ring spreading from the border around the calendar's "learn more" and around each popup control (§ Clickable popup controls). The buckets stop's copy repeats, because a bulk migration is ongoing work rather than one event (`../journey/buckets/buckets-design.md § The copy`). The red dot glides along the wire smoothly. In reduced-motion mode no scene animates (owned by flow).

## The calendar app

The landing calendar is drawn as a real calendar app rather than a cartoon: crisp, layered panels in Figtree. It is an original design in the spirit of familiar calendar apps, not a copy of any product's look, colors or logo.

It is built in two layers. The app's **frame** (its header and sidebar) sits on `chrome`. The **calendar** is a `surface` card with rounded top corners, laid over the frame beside the sidebar, with soft gridlines in `rule`. Inside the sidebar, the small month view is its own `surface` card. The header carries a small app icon of the site's own design, a calendar page in `teal` showing today's date, beside the month heading.

Calendar items take the calendar colors: the event is a solid `teal` chip with `surface` text, and the sidebar's links carry small color markers (`violet`, `teal`), the way a calendar app color-codes its calendars. `teal` and `violet` belong to the calendar app only; the cartoon objects never use them. Red keeps its meaning (today's circle is the visitor's date) and blue keeps its own (the pulsing outline on "learn more"). "Learn more" is a filled `ink` pill with `surface` text.

The app shows no controls that do nothing: there are no look-alike "today", arrow, view or search buttons.

## How drawings are built

### The red dot

The red dot (`../journey/journey-design.md § The red dot`), the event stop's notification, the visitor's answer carried from the chat to the buckets, and the alert the lineage stop hands to the machine, is a light, not a drawn object, and looks the same every time: a small `accent` dot with a soft `accent` glow around it, and a short `accent` tail fading out behind it while it moves. It is the only thing on the site that glows, so the glow reads as a signal in transit rather than as decoration, and it sits alone on the plain light background, apart from any field of glowing shapes. It is built from styled page elements rather than an SVG drawing, since a glow and a fading tail are what it is.

Every other object is drawn as an inline SVG whose fills and strokes use the color roles. Inline SVG scales sharply on every screen, can be animated part by part, keeps its text readable by crawlers and screen readers, and switches palette through the color roles.

## Decisions & Alternatives

| Decision | Alternatives considered | Rationale |
|---|---|---|
| The event stop's red dot glows: a soft glow and a fading tail, the one exception to flat fills. | A flat red dot like the other objects; several glowing lights. | A notification is a signal in transit; one glowing dot makes it read as a light moving along the wire, and keeping it the only glow on the site keeps it meaningful. |
| Popup controls and "learn more" share one marker: in full motion only a ring that grows from a little clear of the object and fades; in reduced motion a steady border there. | A steady border with a ring spreading from it; the border itself growing and thinning; pulsing only until the visitor opens a popup. | One marker for everything clickable reads the same everywhere. A pulse alone, like a pulse button, draws the eye without a hard line around every drawing, and starting it clear of the object keeps it off the object's outline. The ring is a box shadow, which grows smoothly, where an outline moves a whole pixel at a time and stutters. |
| The marker's ring is the site's own CSS. | A component library's pulse button (such as Astro Components Kit). | The ring is a few lines of CSS on the site's own drawn objects; a library's buttons would bring its own look and a dependency for one effect, and the HLD asks for a site that does not look assembled from a kit. |
| Cartoon objects in a clean children's-book style, after Devarsh's reference laptop. | Printed paper objects on a paper surface; a blueprint drawing; transit signage; soft toy-like shapes; hand-drawn doodles. | Objects that are clearly a laptop, a phone, an S3 bucket, a pipeline, an LLM tell the story at a glance, and the calm outlined style feels hand-made rather than generated. |
| The calendar app is layered: a `chrome` frame with a `surface` calendar card, and its own item colors (`teal`, `violet`). | A single flat surface with ink gridlines; copying a familiar calendar product's palette and controls. | A layered, color-coded app reads as a real product at a glance, which flat lines did not. Its own palette keeps it original, and leaving out non-working controls keeps every visible control honest. |
| Two looks: a crisp calendar app for the landing page, cartoon objects for the rest. | Cartoon throughout; everything drawn in one printed-ink style. | The landing page should feel like a real app the visitor recognizes before the journey begins; zooming out to reveal it on a cartoon laptop is the bridge between the two looks. |
| A plain warm off-white background. | A paper texture. | Paper only made sense when the stops were printed objects. A plain background keeps attention on the objects and the red dot. |
| One bright red reserved for the visitor's data, and one strong blue reserved for clickable objects. | Red for both data and clickable highlights; white highlights; a multi-color palette. | With everything else neutral, red always means "this is you" and blue always means "click this", which guides the eye without extra words. Red for both would put a lot of red on screen and blur the two meanings; white would not show against the off-white page. |
| The chat's name field and "Continue as Guest" flash in `accent` when the visitor tries to scroll on without answering. | Keeping `accent` for the dot and data alone; a permanent red outline on both; a red outline on the agent's message only. | The field is where the visitor's data starts, so red there stays within red's meaning of "the visitor's data". Flashing only at the moment the visitor is held keeps red rare and tied to the one thing they need to do; a permanent outline would make the chat the loudest thing on screen. |
| The chat's name field shows focus with a thick `teal` border and a `teal-tint` fill, not the `highlight` ring. | The `highlight` focus ring, as everywhere else; a thick `ink` border; a `teal` underline. | The field sits inside the chat beside the ⓘ badge, whose `highlight` border pulses; a blue ring on the field the visitor is typing in would read as a second popup control. A border in the chat's own color stays plainly visible to keyboard users while belonging to the chat. |
| The chat app is colored in `teal`, the calendar app's color. | `violet`; a new color of the chat's own. | Blue, red and yellow each already mean one thing on the site. Teal makes the site's two drawn apps read as one family, and it is far enough from `highlight` that nothing in the chat looks clickable that is not. |
| Colors as named roles in one tokens file, light only. | Raw colors in each stop; shipping a dark version now. | Light only keeps the first release focused; roles make a dark version a matter of adding values later. |
| Fonts served from the site itself. | A hosted font service. | Faster first load for the HLD's Lighthouse target, and no visitor request to a third party. |
| Shares of the screen are taken of the width beside the scrollbar, through `--vw`. | The `vw` unit; hiding the page scrollbar so the window and the screen are the same width; container query units on each stop. | `vw` counts the scrollbar's strip, so on Windows an object sized with it comes out about 1% too wide, enough to push the lineage map's pulse under the continue pill. Hiding the scrollbar would take away a way to move through the journey and the only position cue some desktop visitors know. Making each stop a size container would also make it the containing block for fixed-position content inside it. |
| Inline SVG drawings. | Raster images; an animation file format played by a library; drawing on a canvas. | SVG stays sharp, themes through color roles, animates part by part, and keeps text crawlable, without an extra library. |

## Open Questions & Future Decisions

- **Exact line weights, sizes and spacing scale** are set when the first stops are drawn, and recorded here.

## References

- `docs/high-level-design.md`: Goals (not template- or AI-looking), Tenets.
- `docs/intent/journey/journey-design.md`: the stops, the wire, main objects.
- `docs/intent/journey/flow/flow-design.md` § Popups: how popups behave.
- Style reference: "Kids drawing cartoon illustration laptop icon", Vecteezy, https://static.vecteezy.com/system/resources/previews/027/887/778/non_2x/kids-drawing-cartoon-illustration-laptop-icon-isolated-on-white-background-vector.jpg (guide only; not used on the site).
