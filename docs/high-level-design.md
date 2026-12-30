# High-Level Design: devarshbhavsar.github.io

## Problem

Devarsh Bhavsar's work and interests are spread across a one-page resume and a LinkedIn profile. Neither can show the shape of a big project: the problem, what was built, how it grew, and how large it got. Recruiters who find Devarsh through LinkedIn or through automated search see a list of bullets. They spend seconds on it and leave without a clear sense of what Devarsh builds or how to reach out.

## Approach

A personal website, hosted on GitHub Pages at no cost, that:

- **Keeps visible text short.** The page itself can be long, carried by visuals and the journey, but the text a visitor sees without interacting is brief. Full detail sits behind a deliberate interaction (a click, an expand, opening a project). Visitors reach Devarsh through a LinkedIn link, with no contact form and no email address on the page; the linked resume carries Devarsh's email for anyone who reads it.
- **Is one journey through what Devarsh has built.** The site is a single continuous journey, in career order, with one stop per major project. Each stop is a working picture of something Devarsh built. The visitor's own interaction (their click on the landing page, and their name if they choose to give it) becomes the data that travels from stop to stop. The journey starts at the landing page and ends at a stop where visitors reach Devarsh. Nothing the visitor enters leaves their browser.
- **Is readable by machines as well as people.** All content is present in the built HTML. The site carries the metadata that LinkedIn link previews and search crawlers read.
- **Looks designed by a person.** Its visual identity (color, type, layout, motion) is chosen deliberately for this site, part by part, and does not fall back on stock template or AI-generated patterns.

## Target Users

- **Recruiters and hiring managers** arriving from LinkedIn, a search result or a recruiting tool that scraped the site. They skim, want to know fast whether Devarsh fits a role, and need an obvious way to reach out.
- **Engineers and interviewers** checking depth, often before or after an interview. They look for detail on how the work was built.
- **Crawlers and scrapers** (search engines, LinkedIn's link preview, recruiting tools). They read the HTML and metadata, not the animation, and are how many recruiters first find the site.

## Goals

- Each stop of the journey makes the work it represents understandable to someone who has never heard of it.
- Every fact on the site can be read from the built HTML, without running the journey's animation.
- Sharing the site's URL on LinkedIn produces a correct preview: title, description and image.
- Hosting and deployment cost $0.
- A visitor would not guess the design came from a template or an AI generator.

## Non-Goals

- **No server or backend.** The site is static files served by GitHub Pages. Anything that needs a server is out unless a free, static-compatible service covers it.
- **No paid services or tools.**
- **Not a copy of the resume.** The site does not reproduce the resume bullet for bullet. It shows Devarsh's work as a journey and links to the resume for the full list.
- **No private or internal information.** Content is a curated public version. Internal notes, review references, placeholder data and anything not meant for a recruiter's eyes never reach the repo.

## Tenets

Ordered: when two conflict, the higher one wins.

1. **Short text on the surface, complete behind a click.** Text visible without interaction is cut hard; page length is not the constraint, word count is. Detail a visitor deliberately opens can be complete.
2. **The journey enhances; it never gates.** Prefer designs where every fact in the journey is also readable without the animation (no motion, a phone, a crawler), as short visible text or as detail behind a click. Any exception is agreed with Devarsh and recorded where it is made.
3. **Launch complete, not early.** The site goes public when every planned section, including the whole journey, is finished, not as a minimal version to grow later.
4. **Static today, structured to grow a backend.** When organizing code and data, prefer seams that let a server-backed version replace a piece later (content loaded from data files rather than written into components, visitor data behind one interface, each stop and animation in its own module) over the simplest static-only shortcut.

## System Design

A static site built with Astro and published to GitHub Pages by a GitHub Actions workflow on each push to `main`, once the site's tests pass.

```mermaid
flowchart LR
  content["Public content<br/>(data files in this repo)"] --> build["Astro build"]
  design["Visual design system<br/>(color, type, layout, motion)"] --> build
  build --> html["Static HTML/CSS<br/>+ journey script"]
  html --> pages["GitHub Pages"]
  pages --> people["Recruiters / engineers"]
  pages --> crawlers["Crawlers / LinkedIn preview"]
```

Planned design areas, each becoming its own design doc under `docs/intent/` as it is planned:

- **Content**: the public data the site is built from, including the contact links and the big projects; the content design settles the rest. Lives in this repo as structured files, curated from the private resume material.
- **Journey**: the continuous visitor journey from the landing page to the contact stop: its stops, the visitor data that travels between them, how a visitor moves through it, and its readable fallback.
- **Visual design system**: palette, typography, layout and motion rules shared by every section.
- **Discoverability**: page metadata, link-preview tags and structured data for crawlers.
- **Build and deploy**: the Astro build, the GitHub Actions workflow that tests and publishes it, and the Pages configuration.

## Key Design Decisions

- **Astro static site.** Astro outputs plain HTML and ships JavaScript only for components that need it, so the page is fast and fully readable by crawlers, while the journey can still use whatever animation library it needs. *Alternatives:* plain HTML/CSS/JS with no build (fewest moving parts, but repeated layout by hand and a harder-to-organize journey); a client-rendered single-page app (content invisible to simple scrapers until JavaScript runs).
- **The journey is the site's main structure.** Devarsh's work is told as a single journey the visitor takes part in, from landing to contact, and the journey is the whole page, so the site is memorable and shows the work in action instead of describing it. *Alternatives:* a conventional page (intro, experience, projects, contact) with an animated story as one section, which is easier to scan but closer to a template; a story of separate before-and-after scenes, which is simpler to build but loses the single thread that ties the roles together.
- **Content lives in this repo, curated by hand.** The site's content is written as its own public data files rather than read from the private resume content. *Alternative:* generating the site from the resume's content files, which would keep the two in sync but would make the build depend on files outside this repo and put private fields one filtering mistake away from publication.
- **Contact by LinkedIn.** A LinkedIn link works on a static site with no extra service, is where recruiters already reach out, and keeps Devarsh's email address off the site's pages, where scrapers look most; it appears only in the resume PDF, as on any resume. *Alternatives:* an email link, which spammers harvest from public pages and repositories; a relay address that forwards to Devarsh's inbox, which needs a separate service to keep; a contact form, which on GitHub Pages needs a third-party form service and would send what the visitor types off the page.
- **Served at `https://devarshbhavsar.github.io/`.** The repository is named `devarshbhavsar.github.io`, which GitHub Pages serves at the root of the user's Pages address. *Alternatives:* a repository with any other name, served under a sub-path (`devarshbhavsar.github.io/<repo>/`), which makes a longer, less memorable URL; a custom domain, which costs a yearly registration fee and breaks the $0 budget.
- **GitHub Actions deploys to Pages.** Each push to `main` builds the site, runs its tests and publishes it only if they pass. This is the standard free path for a site with a build step on GitHub Pages.

## Success Metrics

- Fetching each page without JavaScript returns every fact shown on the site.
- LinkedIn's post inspector shows the intended title, description and image for the site URL.
- Lighthouse performance and accessibility scores are 90 or higher on the home page, mobile profile.
- Monthly cost is $0.
- *Falsification signal:* a reviewer shown the site describes it as "a template" or "AI-made".

## References

- Private resume material: the source of the curated content, kept outside this repository and never published directly.
- Astro: https://astro.build
- GitHub Pages with custom workflows: https://docs.github.com/pages
