# Content — EARS Specs

Design: `content-design.md`. "The content file" is `src/content/stops.json`. "A popup story" is a popup's summary, results and "Built with" line, described in `content-design.md § Popup stories`.

## Links

- [x] **CONTENT-LINK-001**: Wherever the site shows the LinkedIn link or the resume link, the site shall open it in a new browser tab, without giving the new page access to the site's window.
- [x] **CONTENT-LINK-003**: The site's pages shall show no email link and no email address.
- [x] **CONTENT-LINK-004**: The resume link shall point to the resume PDF served by the site itself, at `/resume.pdf`.
- [x] **CONTENT-LINK-005**: The resume PDF the site serves shall contain no phone number.

## Popup stories

- [x] **CONTENT-POPUP-001**: The content file shall hold, for each of the laptop, event, chat, buckets, lineage and machine stops, a popup story with a non-empty summary, at least one result and at least one "Built with" entry.
- [x] **CONTENT-POPUP-002**: The content file shall hold, for the airport stop, a popup story with a non-empty summary.
- [x] **CONTENT-POPUP-003**: The site shall show in each popup, below its title, the stop's popup story from the content file: the summary as a paragraph, then the results as a bulleted list, then a line starting "Built with" followed by the entries, separated by commas, leaving out the list and the line when the story has no results or no entries.
