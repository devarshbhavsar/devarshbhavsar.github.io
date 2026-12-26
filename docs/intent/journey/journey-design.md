---
parent: high-level-design
prefix: JOURNEY
---

# Journey

## Context and Design Philosophy

The journey is the site's main structure: one continuous path from the landing page to the place where visitors reach Devarsh. Along the way, each stop is a working picture of something Devarsh built, in the order Devarsh built them. The visitor is not watching a slideshow about the work. Their own interaction is the data each stop handles, so the visitor sees each piece of work act on something of theirs.

This document holds what the stops share: their order, what every stop must provide, and how the visitor's data moves between them. It owns no requirements of its own. Requirements live with the child nodes listed under *Children*.

Three lenses from the HLD shape every child:

- **Short text on the surface.** A stop's visible text is a label and at most a line. Detail sits behind a deliberate click.
- **The journey never gates.** Every fact a stop shows through animation is also present as text in the built HTML, so a visitor with motion turned off, a phone, or a crawler gets it.
- **Static today, structured to grow a backend.** Stops read their words and numbers from content data and read and write visitor data only through the visitor interface, so either can later come from a server.

## Stops

In journey order. The first stop is the landing page, about Devarsh. Each stop after it is one of Devarsh's major projects, in the order Devarsh built them. Every role in Devarsh's career has at least one, and a role may have more than one. The last stop shows Devarsh's personal LLM project, the Local Coding Assistant, and is where the visitor reaches Devarsh.

A single line, the wire, runs through the whole journey and connects every stop's main object. The visitor's data travels along it.

**The journey runs left to right.** After the calendar's zoom-out, each stop comes in from the right as the visitor scrolls down, and the one before leaves to the left, like a camera panning sideways along the wire. The wire runs horizontally across the middle of the screen: it leaves each main object from the middle of its right side and enters the next from the middle of its left side, so every main object sits on the same horizontal line, vertically centered. Scrolling down still moves the journey forward and scrolling up moves it back; only the picture moves sideways. This holds on every screen shape, phones held upright included.

The sideways movement belongs to full motion. In reduced motion and without JavaScript the journey is an ordinary page read top to bottom: each stop shows its finished picture as its own screen-wide panel, with the wire running across it through its main object from edge to edge, and the panels stack one below the next.

| # | Stop | Work it represents | What the visitor sees |
|---|---|---|---|
| 1 | Calendar (landing) | Devarsh: name, and the question the journey answers | A digital calendar app zoomed into today's date, marked with a red circle. The month heading carries Devarsh's name. Today's box holds an event titled with the question the journey answers, what Devarsh has worked on, and a "learn more" action; activating it means the visitor wants to learn about Devarsh, and starts the journey. |
| 2 | Laptop | Dick's Sporting Goods intern: golf club-fitting appointment scheduler | The calendar zooms out to reveal it is on the screen of a device, a laptop or a phone (see *The devices* below), which pauses here. |
| 3 | Event | Philips Respironics intern: notification system | A bright red notification dot appears where the wire leaves the device and travels right along the wire, pausing halfway. |
| 4 | Chat | Capital One intern: dealership live chat | The wire reaches a second device, a laptop or a phone (see *The devices* below), with a chat open, asking for the visitor's name, with Guest as the alternative. |
| 5 | Buckets | Capital One Associate Software Engineer: S3 bulk-migration tool | The wire runs into an S3 bucket holding the visitor's data as files, and the files move across into a second bucket. |
| 6 | Lineage | Capital One Software Engineer: data lineage | A lineage map of the journey so far slides in along the wire: each place the visitor's data has been is a node on it. The red dot rides in from the buckets and goes into the map's first node, and red rings appear around every node holding the visitor's name, tracing where the name has travelled; as the visitor moves on, the red highlights gather into one red dot on the wire just past the buckets, and the map slides on like every stop (see *The red dot* below). |
| 7 | Machine | Capital One Senior Software Engineer: sensitive-data remediation | The red dot travels the wire into a processing machine, which takes it in, scans the visitor's data and masks their name. |
| 8 | Airport | Capital One Senior Software Engineer: the Lounges team's check-in app system | A boarding pass issued to the visitor, with their name printed in its masked form (an alternating `XxXx…` pattern). |
| 9 | Contact | Personal project: the Local Coding Assistant, an LLM project in progress | A construction sign standing on the wire, a small "UNDER construction" sign hung on it, with the project's title, a line inviting questions, and the links to reach Devarsh on LinkedIn or by email written on it. It opens no popup. The red dot rides in and goes in behind the sign, the end of the journey. |

```mermaid
flowchart LR
  cal["1 Calendar<br/>visitor clicks 'learn more'"] --> lap["2 Laptop<br/>zoom out to a laptop or phone"]
  lap --> ev["3 Event<br/>red dot on the wire"]
  ev --> chat["4 Chat<br/>a second laptop or phone<br/>name, or Guest"]
  chat --> bk["5 Buckets<br/>files copied"]
  bk --> lin["6 Lineage<br/>where the name travelled"]
  lin --> mac["7 Machine<br/>scanned, name masked"]
  mac --> ap["8 Airport<br/>boarding pass"]
  ap --> con["9 Contact<br/>the Local Coding Assistant, under construction<br/>LinkedIn + email"]
```

## The devices

Stops 2 and 4 each show a device, and which device follows the shape of the visitor's screen: a **laptop** on a screen at least as wide as it is tall (computers, and phones held sideways), and a **phone** on a screen taller than it is wide (phones held upright). The device follows the screen's current shape, so rotating a phone swaps the devices.

They are two separate devices. The red dot leaves the first (stop 2), travels the wire, and arrives at the second (stop 4), where the chat is open. The second device looks visibly different from the first, so the visitor reads it as a new object rather than the same one again; how is owned by the visual design.

## The red dot

The red dot is the journey's one moving signal. At stop 3 it is a notification: it leaves the first device, travels the wire and goes into the chat device, where it turns out to be the chat's first message. Once the visitor answers the chat, it carries their data on: it comes out of the chat device, rides the wire and goes into the first bucket at stop 5, where the data turns into the files the bucket holds. As the copy runs it rides on out of the second bucket to stop 6, holding the middle of the screen as the lineage map slides in under it, and goes into the map's first node, where the red highlights appear. Whenever the dot travels between stops it holds the middle of the screen while the wire slides past under it, and its ride follows the scroll both ways: scrolling back to an earlier stop carries the dot back along the wire into the object it came out of, every time. What a stop plays when the dot first arrives (the files rising, the scan, the printing) plays once and stays done; riding back does not undo it. There it comes back as an alert: the red highlights on the lineage map, every place the visitor's name was found, gather into one red dot on the wire just past the buckets, and at stop 7 that dot travels the wire into the machine, carrying what lineage found to the remediation that fixes it. With the name masked, it rides on out of the machine into the boarding pass at stop 8, where the masked name is printed, and out of the pass to the construction sign at stop 9, where it goes in behind the sign at the end of the journey. It is drawn the same every time, in the site's one accent color, so the visitor recognizes it as the thing that moves the story on.

## Each stop's main object

Every stop after the landing page is built around one main object on the wire (the first device, the red dot, the chat device, the buckets, the lineage map, the machine, the boarding pass, the construction sign). A few words of short text sit below it, centered under it; at the contact stop the words and the links are written on the sign itself. The main object is also the stop's **popup control**: activating it opens a popup with the full story of the project it represents and the role it was built in. Two stops differ. The chat device's screen is the chat itself, so the chat stop's popup control is a small ⓘ badge in the chat window on the device's screen rather than the whole device. The contact stop has no popup: everything it has to say is on its sign, and the sign's links are its only controls. How popups behave is owned by the **flow** node; how main objects, floating text and popups look is owned by the visual design.

## The visitor's data

The thing that travels is the visitor's own data:

- **The date.** Today's date when the page loads, shown in the calendar stop's box.
- **The start.** Recorded when the visitor starts the journey from the calendar stop.
- **Their name.** Set at the chat stop, where the visitor either enters a name or chooses Guest. A visitor who chooses Guest, or who reads the site without the interactive journey (for example with no JavaScript), travels as the placeholder "Guest".

Later stops show this data being handled (copied between buckets, scanned and masked, and so on) but do not invent new visitor data. All reading and writing goes through the visitor interface owned by the **visitor** child node; no stop keeps its own copy. Nothing the visitor enters leaves their browser.

## What every stop provides

Each stop is a self-contained unit. Every stop:

1. **Has a scene**: its animation or interaction, built as its own module.
2. **Reads its words and numbers from content data**, never from text written into the scene. What the data holds is owned by the Content design.
3. **Has a plain-text version** in the built HTML carrying every fact the scene shows.
4. **Keeps visible text short**: a few words floating beside its main object, with the full story in the popup its main object opens (the contact stop, whose sign carries all it says, has none).
5. **Uses the visitor interface** for any visitor data it shows or changes.
6. **Fits the flow's movement model.** Most stops play as the visitor scrolls. The calendar, chat and contact stops are hold points where the journey waits for the visitor; the calendar and chat stops require an interaction before the journey continues. The flow node defines both kinds and what a stop exposes for each. A stop with a gate is also told when the visitor tries to scroll past it before completing it, so it can say what is needed.

How the visitor moves from stop to stop, how a stop learns it is active, and how the plain-text version is presented are owned by the **flow** child node.

## Children

| Node | Folder | Owns |
|---|---|---|
| Flow | `flow/` | Moving through the journey: scroll and click, skipping, progress, the motion-off and plain-text presentation, telling stops when they are active. |
| Visitor | `visitor/` | The visitor's data and the single interface every stop uses to read and write it. |
| Calendar | `calendar/` | Stop 1, the landing page. |
| Laptop | `laptop/` | Stop 2. |
| Event | `event/` | Stop 3. |
| Chat | `chat/` | Stop 4. |
| Buckets | `buckets/` | Stop 5. |
| Lineage | `lineage/` | Stop 6. |
| Machine | `machine/` | Stop 7. |
| Airport | `airport/` | Stop 8. |
| Contact | `contact/` | Stop 9. |

## Decisions & Alternatives

| Decision | Alternatives considered | Rationale |
|---|---|---|
| Stops run in career order, earliest role first. | Strongest work first, to put the biggest numbers in front of recruiters sooner. | The journey's thread is one piece of visitor data growing up through more capable systems, from a calendar click to an LLM project. That only reads in career order, and it shows Devarsh's growth from intern to senior engineer along the way. |
| The visitor's own click and name are the data that travels. | Abstract data (particles, generic records) flowing through each stop. | Watching their own name get copied, scanned and masked makes each piece of work concrete to the visitor in a way abstract data does not, and it ties the stops into one thread. |
| The contact stop is a construction sign carrying the Local Coding Assistant's title, line and the contact links. | A half-built neural network with the sign in front of it; a server with a construction sign. | A construction sign is recognized instantly as "being built" by any visitor, and writing the project and the links on it makes the journey's end one clear thing to read and act on. The line on the sign says the Local Coding Assistant is an LLM project, which a picture of a model would only hint at. |
| The devices at stops 2 and 4 follow the screen's shape: laptops on wide screens, phones on tall ones; two separate devices. | Always a laptop at stop 2 and a phone at stop 4; one device for both stops, with the dot leaving and returning to it. | A visitor sees the calendar turn out to be on the kind of device in their hands, which makes the zoom-out a recognizable reveal on every screen. Two devices keep one main object per role and let the wire read as moving forward from one object to the next. |
| After the calendar, the journey runs left to right, driven by scrolling down, on every screen shape; reduced motion and no-script stay an ordinary top-to-bottom page. | Running top to bottom, each stop rising from below; a page that itself scrolls sideways; sideways only on wide screens, with phones top to bottom. | Moving sideways along the wire reads as travelling from one system to the next, where moving down reads as scrolling a long page. Scrolling down stays the input because mouse wheels, trackpads and phones all scroll down naturally, while sideways page scrolling is awkward with a wheel. One direction on every screen shape keeps one layout per stop to build and check. The reduced-motion and no-script page stays top to bottom because an ordinary page is what those modes promise: find in page, links and screen readers work without special handling. |
| Each stop's text sits below its main object. | To its right; above it. | The wire leaves each main object to the right, so text there would sit on the wire; below keeps the wire clear and reads after the picture. |
| One stop per major project, each built around one main object that opens that project's popup; every role has at least one, and a role may have more. Smaller projects have no stop. | Exactly one stop per role; a stop for every notable project; a stop showing more than one role (for example the landing calendar also carrying the Dick's role). | A stop is a working picture of something built, so the unit is the project, not the job title, and a role with two major projects shows both. Keeping to major projects keeps the journey short enough not to lose visitors. How the smaller projects appear is open (see below). |
| The Software Engineer stop shows lineage and the Senior stop after it shows remediation, joined by the red dot. | Remediation at the Software Engineer stop, with lineage left without a stop. | The order tells one story with the visitor's data: the buckets copy it, lineage finds every place the name has gone, and remediation masks it there. Lineage has to come first, because remediation needs to know where the data is. |
| The lineage stop shows the journey so far as a lineage map that slides in along the wire like every stop. | A transit map of the stops; a passport stamped at each stop; a family tree of the name's copies. | The wire the visitor has followed is the data's lineage, so the map invents nothing. A transit map is further from data engineering, a passport is a playful but weaker fit, and a family tree is the stock lineage picture and reads as generic. |
| Lineage hands over to remediation as the red dot: the map's highlights gather into one dot, which travels the wire into the machine. | Only zooming back in, with a small copy of the map on the machine showing each node cleared; the machine as the map's last node, with masking running back along the arrows. | The dot is already the journey's signal that something is on its way, so the visitor reads the handover without explanation, and "an alert raised, then fixed" is the remediation story. Placing the machine inside the map would make one long, busy stop and blur where lineage ends. |

## Open Questions & Future Decisions

- **Projects without a stop.** The pipeline-health dashboard, data retention, the OneStream analysis and the patent have no stop. They may appear as smaller elements along the path that the visitor passes without stopping; to be decided while designing the stops.
- **Resume link.** The site links to Devarsh's resume (HLD Non-Goals). On laptop-sized screens it sits in the calendar stop's sidebar, with LinkedIn and email; where it sits on phones is open. What it points to is a placeholder until Devarsh provides it.
- **Each stop's words and numbers** are chosen when that stop is designed, and recorded in the Content design. The lineage stop's popup text waits on Devarsh describing the lineage work.

## References

- `docs/high-level-design.md`: Approach (the journey), Tenets.
