---
parent: high-level-design
prefix: CONTENT
---

# Content

## Context and Design Philosophy

The site's words and numbers live in one public data file, `src/content/stops.json`, curated by hand from Devarsh's private resume material (`../../high-level-design.md § Key Design Decisions`). Stops read everything they say from it (`../journey/journey-design.md § What every stop provides`). Each stop's own design settles its label, line and any words drawn into its scene; this design settles what the file holds for the popups and the rules every piece of content follows.

## Curation rules

- **Public only.** Content says nothing a recruiter could not read on Devarsh's public resume: no performance-review material, no internal cost or headcount figures beyond those already on the resume, no open questions or notes.
- **Explain internal names, never print them.** Capital One's internal platforms, teams, tools and initiatives are described by what they are ("the enterprise lineage platform", "a legacy analytics AWS account") rather than named. Well-known outside companies are named (Discover, Boston Consulting Group), as are public products and stores (Golf Galaxy) and widely used tools (Databricks, LiveChat).
- **Resume voice.** Sentences start with the verb and leave out the subject, as resume bullets do ("Built…", "Led…"), and results lead with their numbers.
- **The resume's figures.** Where Devarsh's records give more than one figure for the same result, the content uses the one on the current resume.

## Links

The content file holds the site's two links, the resume and LinkedIn, each with its label and target. There is no email link (`../../high-level-design.md § Key Design Decisions`), and no email address appears anywhere on the site. A link marked to open in a new tab does so wherever the site shows it; LinkedIn is marked, so a visitor who checks Devarsh's profile keeps the journey open in its own tab. The resume opens in place.

## Popup stories

Every stop from the laptop to the airport has a popup (`../journey/flow/flow-design.md § Popups`). Its title is the stop's role, Devarsh's company and job title. Below the title, the popup tells the story of the stop's project, and only that project, in three parts:

- **The summary**: one short paragraph on what the project was for and what Devarsh built or led, with any internal platform explained in plain words.
- **The results**: a short list, usually two to four lines, each one outcome, with its number first where there is one.
- **Built with**: one line, labelled "Built with", naming the main languages, frameworks and services used.

The airport stop's popup keeps placeholder words until Devarsh describes the lounge check-in work; until then it has a summary only.

How the popup looks is owned by the visual design (`../visual-design/visual-design-design.md § Popups`).

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| A popup's shape | A summary paragraph, a list of results and a "Built with" line. | One paragraph; problem, approach and results as separate headed sections. | A recruiter skims for what was built, what it achieved and with what; three short parts answer those at a glance without headings that would crowd a small card. |
| Which links open a new tab | LinkedIn only. | Both links; none. | LinkedIn is a whole other site, and leaving the journey for it would lose the visitor's place. |
| What a popup covers | The stop's one project. | Everything Devarsh did in the role. | The journey shows Devarsh's big projects, one per stop; the resume covers the rest of each role. |
| Internal names | Described in plain words, never named. | Named as on internal records; left out entirely. | Internal names mean nothing to an outside reader and may not be Devarsh's to publish; leaving the platforms out entirely would lose what the work was for. |
| Voice | Resume style: verb first, no subject. | "I built…"; "Devarsh built…". | It matches the resume a visitor may already have read, and keeps every line short. |

## Open Questions & Future Decisions

- The airport stop's popup story, once Devarsh describes the lounge check-in work.
