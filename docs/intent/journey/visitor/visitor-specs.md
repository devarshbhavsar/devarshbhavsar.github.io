# Visitor — EARS Specs

Design: `visitor-design.md`. "The visitor interface" is the single interface every stop uses for the visitor's data. Journey date, Started, Name and Masked name are the fields defined in `visitor-design.md § The visitor's data`. Stop names are the journey's stops, defined in `../journey-design.md`.

## Data

- [x] **JOURNEY-VISITOR-DATA-001**: The site shall hold the visitor's data only in the page's memory, so that it is gone when the page is reloaded.
- [x] **JOURNEY-VISITOR-DATA-002**: The site shall not send any of the visitor's data off the visitor's device.
- [x] **JOURNEY-VISITOR-DATA-003**: When the page loads, the visitor interface shall set Journey date to today's date in the visitor's time zone, and shall not change it for the rest of the page load.
- [x] **JOURNEY-VISITOR-DATA-005**: When the visitor activates "learn more" on the calendar stop, the visitor interface shall set Started.
- [x] **JOURNEY-VISITOR-DATA-004**: While Name is unset, the visitor interface shall report Name as `Guest`.

## Name rules

- [x] **JOURNEY-VISITOR-NAME-001**: When the visitor submits a name on the chat stop, the visitor interface shall remove leading and trailing spaces from it.
- [x] **JOURNEY-VISITOR-NAME-002**: When the visitor submits a name on the chat stop, the visitor interface shall replace each run of spaces inside it with a single space.
- [x] **JOURNEY-VISITOR-NAME-003**: If a name submitted on the chat stop contains any character other than letters of any language (including accent marks attached to a letter), spaces, hyphens, apostrophes and periods, then the visitor interface shall reject it and leave the visitor's data unchanged.
- [x] **JOURNEY-VISITOR-NAME-004**: If a name submitted on the chat stop is longer than 24 characters after its spaces are trimmed and collapsed, counting each character as the visitor sees it, then the visitor interface shall reject it and leave the visitor's data unchanged.
- [x] **JOURNEY-VISITOR-NAME-005**: If a name submitted on the chat stop is empty after its spaces are trimmed, then the visitor interface shall reject it and leave the visitor's data unchanged.
- [x] **JOURNEY-VISITOR-NAME-006**: When the visitor interface accepts a name submitted on the chat stop, it shall set Name to that name with its capitalization exactly as typed.
- [x] **JOURNEY-VISITOR-NAME-007**: When the visitor chooses Guest on the chat stop, the visitor interface shall set Name to `Guest`.
- [x] **JOURNEY-VISITOR-NAME-008**: When the visitor interface rejects a submitted name, it shall report to the chat stop which rule the name broke.

## Masking

- [x] **JOURNEY-VISITOR-MASK-001**: The visitor interface shall derive Masked name from Name by replacing each letter (counted as the visitor sees it, so an accented letter is one) with `X` or `x`, alternating and starting with `X`, with the alternation continuing across any spaces, hyphens, apostrophes and periods.
- [x] **JOURNEY-VISITOR-MASK-002**: The visitor interface shall keep every space, hyphen, apostrophe and period of Name unchanged, in place, in Masked name.

## Interface

- [x] **JOURNEY-VISITOR-API-001**: Every stop shall read and change the visitor's data only through the visitor interface, keeping no copy of its own.
- [x] **JOURNEY-VISITOR-API-002**: The visitor interface shall provide operations to read the current data, start the journey, submit a name, choose Guest, and watch for changes.
- [x] **JOURNEY-VISITOR-API-003**: When the visitor's data changes, the visitor interface shall notify every stop watching for changes.
- [x] **JOURNEY-VISITOR-API-004**: When a stop that shows the visitor's name or masked name is notified of a change, the stop shall update what it shows to the new value.
