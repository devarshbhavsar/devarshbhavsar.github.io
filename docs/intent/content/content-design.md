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

The content file holds the site's two links, the resume and LinkedIn, each with its label and target. There is no email link (`../../high-level-design.md § Key Design Decisions`), and no email address appears on the site's pages. A link marked to open in a new tab does so wherever the site shows it; both links are marked, so a visitor who reads the resume or checks Devarsh's profile keeps the journey open in its own tab.

**The resume.** The resume link opens a PDF the site serves itself, at `/resume.pdf` (the file is `public/resume.pdf`). It is the public copy of Devarsh's resume: built from the same resume source, identical except that it leaves out Devarsh's phone number. It keeps the email address and the LinkedIn link, as any resume sent to a recruiter does. When Devarsh's resume changes, the public copy is rebuilt the same way and replaces the file. A PDF's text cannot be checked by the site's tests, so whoever replaces the file reads it first to confirm the phone number is absent.

## Popup stories

Every stop from the laptop to the airport has a popup (`../journey/flow/flow-design.md § Popups`). Its title is the stop's role, Devarsh's company and job title. Below the title, the popup tells the story of the stop's project, and only that project, in three parts:

- **The summary**: one short paragraph on what the project was for and what Devarsh built or led, with any internal platform explained in plain words.
- **The results**: a short list, usually two to four lines, each one outcome, with its number first where there is one.
- **Built with**: one line, labelled "Built with", naming the main languages, frameworks and services used.

The airport stop is Devarsh's current team, where the work has just begun: its popup has a summary of what the work covers, and no results or "Built with" line yet.

How the popup looks is owned by the visual design (`../visual-design/visual-design-design.md § Popups`).

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| A popup's shape | A summary paragraph, a list of results and a "Built with" line. | One paragraph; problem, approach and results as separate headed sections. | A recruiter skims for what was built, what it achieved and with what; three short parts answer those at a glance without headings that would crowd a small card. |
| Which links open a new tab | Both, the resume and LinkedIn. | LinkedIn only; none. | Each takes the visitor somewhere else, LinkedIn's site or a PDF viewer, and opening it in place would lose the visitor's place in the journey. |
| Where the resume lives | A PDF served by the site itself. | A file on a hosting service such as Google Drive; the PDF embedded in a popup; an HTML copy of the resume. | The site's own file costs nothing, works without JavaScript and on every device, and depends on no other service. A hosted file lands the visitor in another service's viewer and breaks if its sharing changes; phones show embedded PDFs poorly; an HTML copy is what the HLD rules out (*Not a copy of the resume*). |
| What the public resume leaves out | The phone number. | Nothing; the phone number and the email address. | A phone number on a public page invites calls and texts from anyone; the email address is how recruiters reply to a resume, and Gmail's filtering handles what scrapers send. |
| What a popup covers | The stop's one project. | Everything Devarsh did in the role. | The journey shows Devarsh's big projects, one per stop; the resume covers the rest of each role. |
| Internal names | Described in plain words, never named. | Named as on internal records; left out entirely. | Internal names mean nothing to an outside reader and may not be Devarsh's to publish; leaving the platforms out entirely would lose what the work was for. |
| Voice | Resume style: verb first, no subject. | "I built…"; "Devarsh built…". | It matches the resume a visitor may already have read, and keeps every line short. |

## Open Questions & Future Decisions

- The airport stop's results and "Built with" line, once the lounge check-in work has them.
