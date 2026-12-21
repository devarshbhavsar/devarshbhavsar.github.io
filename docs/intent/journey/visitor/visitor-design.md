---
parent: journey
prefix: JOURNEY-VISITOR
---

# Visitor

## Context and Design Philosophy

The visitor's data is the thread through the journey: the click that starts it and the name the visitor gives. Every stop that shows or changes this data goes through one interface owned here. No stop keeps its own copy, and no stop computes its own version of a derived value such as the masked name.

The data lives only in the page's memory and is gone on reload. Nothing the visitor enters leaves their browser (HLD Approach). The interface is the seam the HLD tenet *Static today, structured to grow a backend* asks for: a future server-backed version replaces what sits behind the interface, and no stop changes.

## The visitor's data

| Field | Set by | Value |
|---|---|---|
| **Journey date** | Set when the page loads. | Today's date in the visitor's own time zone at load. The calendar stop's box shows this date, and any stop that shows the date of the visitor's click reads it from here. It does not change if the visitor's clock passes midnight during the visit. |
| **Started** | The calendar stop, when the visitor activates "learn more". | Whether the visitor has started the journey. |
| **Name** | The chat stop, when the visitor submits a name or chooses Guest. | The visitor's name after the rules below, or the placeholder `Guest`. Unset until the chat gate is completed. |
| **Masked name** | Derived from Name; never set directly. | The masked form of Name, by the masking rule below. |

Before the chat gate is completed, a stop that needs a name reads the placeholder `Guest`. In the no-script mode the visitor is always `Guest`.

## Name rules

Applied when the visitor submits a name at the chat stop:

1. Leading and trailing spaces are removed, and any run of spaces inside the name becomes a single space.
2. The name may contain letters from any language, spaces, hyphens, apostrophes and periods. A submission containing anything else (digits, emoji, symbols) is not accepted.
3. The name is at most 24 characters, counted as the visitor sees them (an accented letter is one character), so it fits on the boarding pass.
4. An empty submission is not accepted.
5. Capitalization is kept exactly as the visitor typed it.

A visitor who types `Guest` as their name is treated like any other name.

When a submission is not accepted, the visitor's data does not change; how the chat stop tells the visitor is owned by the chat node.

## Masking rule

The masked name replaces each letter of Name with `X` or `x`, alternating and starting with `X`, so it has the same length as the name it masks. Spaces, hyphens, apostrophes and periods stay as they are, and the alternation continues across them.

| Name | Masked name |
|---|---|
| `Sam` | `XxX` |
| `Priya` | `XxXxX` |
| `Guest` | `XxXxX` |
| `Mary Ann` | `XxXx XxX` |
| `J.R.` | `X.x.` |

The machine stop shows this masking happening; the airport and contact stops show the result. All three read it from this interface.

## The interface

| Operation | Used by | Effect |
|---|---|---|
| Read the current data | Any stop | Returns Journey date, Started, Name (or `Guest` if unset) and Masked name. |
| Start the journey | Calendar | Sets Started. |
| Submit a name | Chat | Applies the name rules. If accepted, sets Name; otherwise reports why it was not accepted and changes nothing. |
| Choose Guest | Chat | Sets Name to `Guest`. |
| Watch for changes | Any stop | Notifies the stop whenever the data changes, so a stop already passed shows a name changed later. |

Stops render from what the interface gives them and update when notified, rather than reading the data once. That is what lets a name changed after scrolling back show up at every later stop, and it is also what would let a server-backed version deliver data later than the stop first renders.

## Decisions & Alternatives

| Decision | Alternatives considered | Rationale |
|---|---|---|
| The masked name is derived here, not by the machine stop. | The machine stop masks the name and hands its result onward. | Three stops show the masked name. Deriving it in one place guarantees they agree, and keeps the masking rule independent of the machine's animation. |
| The mask keeps the name's length. | A fixed-length mask that hides the length too. | Matching length makes visitors recognize their own name being masked, which is the point of the scene. |
| Names are limited to letters, spaces, hyphens, apostrophes and periods, at most 24 characters. | Accepting any text. | The name is printed into scenes (the boarding pass especially); a bounded, letter-based name always fits and always masks cleanly. |
| Stops watch for changes instead of reading once. | Each stop reads the data when it first renders. | Names can change after later stops have rendered, and a future server-backed version may answer after a stop renders. |

## Open Questions & Future Decisions

None at present.

## References

- `docs/high-level-design.md`: Approach (nothing leaves the browser), Tenets (*Static today, structured to grow a backend*).
- `docs/intent/journey/journey-design.md`: the visitor's data as the journey's thread.
- `docs/intent/journey/flow/flow-design.md`: gates, reloading, no-script mode.
