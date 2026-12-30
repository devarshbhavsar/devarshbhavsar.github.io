# devarshbhavsar.github.io

## LID
- Mode: Full
- Version: 1.4.7

## Working agreements

- **Propose website file structure as it is created.** When adding the site's source files (Astro components and pages, TypeScript/JavaScript, CSS, data files) or their folders, propose how they are organized (by section, stop, animation, and so on) and get Devarsh's agreement before laying them down. The LID docs under `docs/` are organized by the agent following LID's conventions and need no proposal. The HLD tenet *Static today, structured to grow a backend* is the lean that proposal follows.
- **Two stops per change: design, then the UI.** Devarsh has chosen a consolidated cadence in place of a stop at every LID phase:
  1. **Design pass, without stopping.** The agent walks HLD check → LLD → EARS → edge audit on its own. It drafts and revises the docs and specs, runs the LLD probe, the consistency check and the divergence probe, and settles what it can with its own judgment.
  2. **Stop 1: one design review.** The agent presents the whole change in one message: what the design and specs now say (plain summary, spec IDs added, changed or deleted), and a numbered list of every call that needs Devarsh's judgment. Every spec fork (a spec that admits more than one reading) is listed with the reading the agent chose and the alternative; none is buried or silently settled. Devarsh approves once, or answers by number.
  3. **Build pass, without stopping.** Failing tests first, then code, then coherence verification. The agent checks the visual and interaction result itself: Playwright screenshots at a wide and a phone size, read and judged by eye, at the moments the change affects; it fixes what it finds and re-checks. A fix that changes intended behavior goes back into the docs and specs first, and is reported at stop 2.
  4. **Stop 2: Devarsh tries it in the UI.** The agent leaves the site running locally (`npx astro build && npx astro preview --port 4322 --ignore-lock`), gives the address, says exactly what to try and what should happen, and lists the test results, what it checked visually (with screenshot paths), anything it could not check (such as real Safari), and anything that changed since stop 1. Devarsh's feedback starts a new pass from whichever phase it affects.
  - Still asked about as they come up, outside the two stops: anything hard to undo, and a new source file or folder (see above).
  - **Commits need no asking.** The agent commits finished work on the current branch itself, with a clear message, once its checks pass (at least after each stop 2). Pushing is still asked.

## Linked-Intent Development (MANDATORY)

**Consult the `linked-intent-dev` skill for ALL code changes.** All changes flow through the arrow of intent in one direction:

```
HLD → LLDs → EARS → Tests → Code
```

- **All changes**: consult the `linked-intent-dev` skill if your harness provides it; otherwise read `docs/lid/workflow.md` before making changes, and if it is missing and `## LID` records no decline, offer the user once to add it from https://raw.githubusercontent.com/jszmajda/lid/v1.4.7/plugins/linked-intent-dev/skills/update-lid/references/workflow-doc.md (on decline, add `- Workflow doc: declined` to `## LID`). The workflow in one line: HLD check → LLD → EARS specs → edge audit → failing tests first → code — inspected at each phase.
- **Bug fixes**: walk the arrow like any other change — find where behavior diverged from intent and cascade from there. No short-circuit.

Each phase's output is inspected — by the user or an inspector they name — before the next begins; ambiguous spec readings go back to the user. **Docs carry current intent, written to be read cold** — write each doc as if authored fresh today, from current intent alone: no narration of how it changed, no meaning that needs the conversation that produced it, no rebuttals to questions only a past discussion raised. Rationale, considered alternatives, and constraints a fresh author would independently write stay; record rejected alternatives and why in the LLD's Decisions & Alternatives table, not as asides in body prose.

**Memory vs. intent.** Before saving durable project knowledge to agent or tool memory, test whether it is project *intent* — would a fresh agent, in any tool, next session, need it to build this system correctly? If yes, record it in the arrow (HLD / LLD / EARS / decision doc), which travels and cascades — not in private, per-tool memory, where intent escapes the arrow. Knowledge about the user or how they like to work stays in memory.

### Navigation

| What you need | Where to look |
|---|---|
| High-level design | `docs/high-level-design.md` |
| Design tree (sub-HLDs, LLDs, their specs) | `docs/intent/` — one folder per node |
| EARS specs | beside each design doc as `{node}-specs.md` in the node's folder under `docs/intent/` |
| Decision docs | `docs/decisions/` (project-level) and `docs/intent/<segment>/decisions/` |

### Terminology

- **HLD**: High-Level Design — single project-level doc at `docs/high-level-design.md`.
- **LLD**: Low-Level Design — detailed component design doc in `docs/intent/`. The design layer is a recursive tree: the root is the HLD, leaf LLDs own EARS, and a component deep enough to outgrow one doc becomes a sub-HLD (HLD-shaped, owns no EARS) with children beneath it. "HLD" and "LLD" are roles by position; depth-2 (one HLD over flat leaf LLDs) is the default.
- **EARS**: Easy Approach to Requirements Syntax — structured one-line requirements beside each design doc as `{node}-specs.md` in the node's folder under `docs/intent/`. IDs are path-concatenated — the root-to-leaf path of the owning segment plus a number — so a prefix grep gathers a subtree. Markers: `[x]` implemented, `[ ]` active gap, `[D]` deferred.
- **Arrow**: the unidirectional chain from vision to code (HLD → LLDs → EARS → Tests → Code). Strictly a DAG of intent.
- **Arrow segment**: the territory owned by one leaf LLD — the LLD itself plus the specs, tests, and code that cite its EARS IDs. The boundary is the leaf prefix. Within-segment cascade is free; across-segment cascade pauses.
- **Cascade**: propagating a change downstream through the arrow so adjacent levels stay coherent.

### Code annotations

Annotate code and tests with `@spec` comments citing EARS IDs:

```
// @spec AUTH-UI-001, AUTH-UI-002
```

Place the annotation at the *entry point of the behavior's implementation graph* — the topmost function or module owning the specified behavior, not every helper. When a behavior spans multiple subsystems (UI + API + database, for example), annotate at the entry point in each subsystem. Tests follow the same rule: annotate the test that directly exercises the spec, not every inner assertion.
