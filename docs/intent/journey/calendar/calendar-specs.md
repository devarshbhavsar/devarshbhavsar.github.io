# Calendar stop — EARS Specs

Design: `calendar-design.md`. "Journey date" is the visitor's date set at page load (`../visitor/visitor-design.md § The visitor's data`). "Today's box" is the day box for the journey date. "Neighboring boxes" are every other day box of the month view. "Full-motion mode", "reduced-motion mode" and "no-script presentation" are flow's modes (`../flow/flow-design.md § Modes`); "while JavaScript is running" means full-motion or reduced-motion mode. Every visible word below (the heading's form, the event title, "learn more") comes from the site's content file.

## The month view

- [x] **JOURNEY-CALENDAR-VIEW-001**: While JavaScript is running, the calendar stop shall show the month view of the journey date's month as seven columns, weeks starting on Sunday, with days from the neighboring months filling the first and last weeks.
- [x] **JOURNEY-CALENDAR-VIEW-002**: While JavaScript is running, the calendar stop shall show a heading at the top of the screen reading "Devarsh's" followed by the English name of the journey date's month, with no year.
- [x] **JOURNEY-CALENDAR-VIEW-003**: The calendar stop shall center today's box on the screen, at least 60 percent of the screen's width on screens narrower than 768 pixels and at least 40 percent of the screen's width on wider screens, with neighboring boxes cut off at the edges of the calendar card.
- [x] **JOURNEY-CALENDAR-VIEW-004**: While JavaScript is running, the calendar stop shall show each day box's date number in that box's top-left corner.
- [x] **JOURNEY-CALENDAR-VIEW-005**: The calendar stop shall show nothing in a neighboring box other than its date number.
- [x] **JOURNEY-CALENDAR-VIEW-006**: While JavaScript is running, at every screen size from 320 to 1920 pixels wide and at least 320 pixels tall, the calendar stop shall continue the grid with further weeks of the neighboring months, so that day boxes cover the calendar card below the day labels, from top to bottom, across the width of the grid's columns.
- [x] **JOURNEY-CALENDAR-VIEW-007**: While JavaScript is running, the calendar stop shall show the date numbers of days outside the journey date's month in the `shade` color role.
- [x] **JOURNEY-CALENDAR-VIEW-008**: The calendar stop shall show, directly under the heading, a row of short day names from SUN to SAT in the `ink-muted` color role, each centered over its column, at every scroll position within the calendar stop.
- [x] **JOURNEY-CALENDAR-VIEW-009**: When today's box is in the grid's first or last column, the calendar stop shall keep today's box centered and leave the space beyond that column empty, with the grid's edge line visible.

## The app's look

- [x] **JOURNEY-CALENDAR-LOOK-001**: The calendar stop shall draw its header and sidebar on the `chrome` color role, and the month view on a card in the `surface` color role with rounded top corners, beginning directly below the header.
- [x] **JOURNEY-CALENDAR-LOOK-002**: The calendar stop shall draw the grid's lines in the `rule` color role.
- [x] **JOURNEY-CALENDAR-LOOK-003**: The calendar stop shall show the event as a chip filled with the `teal` color role, with its title in the `surface` color role.
- [x] **JOURNEY-CALENDAR-LOOK-004**: While JavaScript is running, the calendar stop shall show, beside the heading, an app icon showing today's date number.
- [x] **JOURNEY-CALENDAR-LOOK-005**: The sidebar shall show a small color marker beside each link: `violet` for the resume and `teal` for LinkedIn.

## Sidebar

- [x] **JOURNEY-CALENDAR-SIDE-001**: While the screen is at least 768 pixels wide, the calendar stop shall show a sidebar along the left edge of the screen, directly below the heading, without moving today's box from the center of the screen.
- [x] **JOURNEY-CALENDAR-SIDE-002**: While the screen is at least 768 pixels wide, the calendar stop shall keep the sidebar clear of today's box.
- [x] **JOURNEY-CALENDAR-SIDE-003**: While JavaScript is running and the screen is at least 600 pixels tall, the sidebar shall show a small month view of the journey date's month, with today's date number inside a filled circle in the `accent` color role.
- [x] **JOURNEY-CALENDAR-SIDE-004**: The sidebar shall show links to Devarsh's resume and LinkedIn, whose labels and targets come from the site's content file.
- [x] **JOURNEY-CALENDAR-SIDE-006**: Wherever the calendar is drawn, the calendar stop's page included and the laptop stop's screen included, the sidebar shall left-align the small month view's heading, its month and year, with the view's left edge.
- [x] **JOURNEY-CALENDAR-SIDE-005**: While the page is in the no-script presentation or the screen is less than 600 pixels tall, the sidebar shall show its links without the small month view.
- [x] **JOURNEY-CALENDAR-SIDE-006**: While the screen is less than 768 pixels wide, the calendar stop shall not show the sidebar.

## Today's box

- [x] **JOURNEY-CALENDAR-TODAY-001**: While JavaScript is running, the calendar stop shall show today's date number inside a filled circle in the `accent` color role.
- [x] **JOURNEY-CALENDAR-TODAY-002**: The calendar stop shall show, inside today's box, one event titled "What has Devarsh worked on?".
- [x] **JOURNEY-CALENDAR-TODAY-003**: While the screen is at least 600 pixels tall, the calendar stop shall show "learn more" inside today's box, below the event.

## Learn more

- [x] **JOURNEY-CALENDAR-LEARN-001**: The calendar stop shall show "learn more" from the moment the stop is first displayed, without waiting for the pointer or keyboard focus to reach it.
- [x] **JOURNEY-CALENDAR-LEARN-002**: The calendar stop shall make "learn more" a link that the Tab key can reach and whose target is the start of the laptop stop.
- [x] **JOURNEY-CALENDAR-LEARN-003**: While JavaScript is running, when the visitor activates "learn more", the site shall not follow the link's jump, leaving the move to the laptop stop to flow's glide.
- [x] **JOURNEY-CALENDAR-LEARN-004**: While the page is in full-motion mode, the calendar stop shall mark "learn more" with a ring in the `highlight` color role that repeatedly grows outward and fades, with no steady outline.
- [x] **JOURNEY-CALENDAR-LEARN-005**: While the page is in reduced-motion mode, the calendar stop shall show a steady outline in the `highlight` color role around "learn more".

## Screen sizes

- [x] **JOURNEY-CALENDAR-SIZE-001**: While the screen is less than 600 pixels tall, the calendar stop shall lay out today's date number, its event and "learn more" side by side on one line, inside today's box.
- [x] **JOURNEY-CALENDAR-SIZE-002**: While the screen is at least 320 pixels tall and between 320 and 1920 pixels wide, the calendar stop shall keep the heading and today's box, with all of its contents, fully on screen.

## No-script presentation

- [x] **JOURNEY-CALENDAR-NOSCRIPT-001**: While the page is in the no-script presentation, the calendar stop shall show the heading "Devarsh's calendar".
- [x] **JOURNEY-CALENDAR-NOSCRIPT-002**: While the page is in the no-script presentation, the calendar stop shall show no date number in any day box and no circle in today's box.
- [x] **JOURNEY-CALENDAR-NOSCRIPT-003**: While the page is in the no-script presentation, when the visitor activates "learn more", the page shall move the visitor to the start of the laptop stop.
