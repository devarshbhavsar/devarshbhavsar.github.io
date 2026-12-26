---
parent: journey
prefix: JOURNEY-CONTACT
---

# Contact stop

## Context and Design Philosophy

The contact stop is stop 9, the end of the journey (`../journey-design.md § Stops`). It shows Devarsh's personal LLM project, the Assistant, which is still being built, and it is where the visitor reaches Devarsh. The Assistant is pictured as a half-built neural network with an "under construction" sign in front of its unfinished part. The visitor's masked name arrives along the wire as tokens, the way a language model reads text, passes through the layers that are built, and stops where the unfinished layers begin: the journey ends at the edge of what Devarsh is building now, and the links to reach Devarsh sit right below it.

The model, with its sign, is the stop's main object. The contact stop is a hold stop with no gate (`../flow/flow-design.md § Hold points and gates`): the page ends here, the scroll-to-continue pill does not appear, and the stop plays its own animation once the visitor reaches it.

## The model

The model is drawn the way neural networks are drawn in diagrams, lying on its side along the wire so data flows through it left to right like the rest of the journey: upright columns of round nodes, its layers, with thin lines joining the nodes of one layer to the nodes of the next. Each node is a circle with a thick `ink` outline, in the cartoon style's even line (`../../visual-design/visual-design-design.md § The cartoon style`); the joining lines are thin and `ink-muted`, so the nodes read first. In order from the left:

1. an **input layer** of five nodes filled `detail`, where the wire meets the model;
2. two built **hidden layers** of five nodes each, filled `surface`;
3. two **unfinished layers**, five nodes and then three, the shape of an output layer, drawn as dashed `ink` outlines with no fill.

Every node of the input layer is joined to every node of the first hidden layer, and every node of the first hidden layer to every node of the second. The two unfinished layers are joined to each other by dashed lines, sketched in but not built. Nothing yet joins the second hidden layer to the first unfinished one: that gap is where the model stops today.

The layers stand evenly spaced, each centered on the wire's line, its middle node on the wire. The wire comes in from the left through the input layer and the hidden layers, behind their nodes, and ends where the tokens rest, in the gap before the first unfinished layer.

**The sign.** In front of the unfinished layers, between them and the viewer, stands a small A-frame construction sign: a board with diagonal stripes in `signal` and `ink` along its top, the words **Under construction** on it in `ink`, and two legs. Being nearer the viewer it stands lower than the layers, its board below the wire's line and its legs reaching below their lowest nodes, and it covers the lower part of the unfinished layers, whose dashed upper nodes show above it. It is drawn in the same style and is part of the main object.

The model and sign together are about 48% of the screen's width on wide screens and 78% on tall ones, centered on the screen, with the layers' middles on the wire's line. No wire leaves the object.

## The tokens

The visitor's masked name (`../visitor/visitor-design.md § Masking rule`) is split into tokens: each word in turn into pieces of up to three characters, left to right, with the space before a word kept at the start of its first piece. `XxXxX` becomes `XxX`, `xX`; `XxXx XxX` becomes `XxX`, `x`, ` XxX`. Each token is a small chip: `surface`, a thin `accent` outline and its characters in `accent` in the monospace typeface, the visitor's data in transit.

**Where they rest.** The chips stand in a column in the gap before the first unfinished layer, centered on the wire's line, the first token at the top, as a model holds a sequence: they have passed through the built layers and stop where the model is not yet built.

**How they arrive.** When the stop's animation plays, the chips come out one after another, about 0.25 seconds apart, from the middle input node, where the red dot carrying the visitor's data went in (`../airport/airport-design.md § The dot rides on`). Each rides the wire through the hidden layers, in front of them, over about 1.4 seconds, easing out, and then moves up or down into its place in the column with a slight overshoot. When the last chip has settled, the sign's stripes flash once, brightening and returning over about 0.4 seconds, and the animation is over.

The animation plays once per page load, starting about 0.3 seconds after the stop is reached so the glide onto it has settled. A name changed later re-forms the column at once, without replaying.

## The popup control

The model and its sign are the stop's main object and popup control: activating it opens the Assistant's popup. One thick `highlight` border runs around it, pulsing like every popup control's, shown whenever the stop shows.

## Floating text and the links

Below the object, centered under it, from the site's content file: a title, **The Assistant**, a smaller line, **A personal LLM project, under construction**, and below that the two links to reach Devarsh, **LinkedIn** and **Email**, side by side. The links are ordinary links, outside the popup control. The text shows whenever the stop shows.

## Modes

- **Reduced-motion mode** and the **no-script presentation** show the finished picture: the chips in their column, the sign, the steady border, the floating text and the links, with nothing moving.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| How the model is drawn | As a neural network diagram: columns of nodes joined by thin lines. | A transformer drawn as a row of solid slabs, one per block, in three-quarter view. | The node-and-line diagram is the picture most people know for a neural network, and it reads at a glance as "an AI model"; unfinished nodes and missing lines show plainly what is not built yet. Slabs read as hardware or a bookshelf before they read as a model. |
| Which way the model lies | On its side, layers left to right along the wire. | Upright, with data rising from the bottom. | The whole journey flows left to right along the wire; an upright model would turn the data through a corner and make a tall object on a phone. Lying along the wire, the tokens visibly run into the model and stop at its unfinished end. |
| How the name splits into tokens | Each word into pieces of up to three characters. | One token per character; one per word. | Pieces read as subword tokens, which is what a language model reads; single characters make a long, dull column, and whole words would not look like tokens. |
| Where the tokens stop | In a column at the first unfinished layer. | Inside the last built layer; queued along the wire. | A column is how a model holds a sequence, and stopping at the unfinished layer says "this is as far as the Assistant goes today" without words. |
| Where the sign stands | In front of the unfinished layers, nearer the viewer. | Beside the model, to the right of the unfinished layers. | Standing in front of the unfinished part, the sign reads as a barrier at a building site and ties "under construction" to exactly the layers that are unbuilt; beside the model it read as a separate object and widened the stop. |
| Where the links are | In the floating text below the object. | Inside the sign; inside the popup only. | The links are the page's way onward and must be one click away in every mode; a link cannot sit inside the popup control's button. |
