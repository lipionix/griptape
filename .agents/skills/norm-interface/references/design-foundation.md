# Design foundation, components and illustrations

Read by the map in the [main skill file](../SKILL.md). Each section from a G heading to the next heading of the same level contains a complete rule and its checks.

## G-07. Choosing a design foundation and resolving conflicts

Before designing, check the available project materials: the design system, the component library, styles, mockups and existing screens. Rely on the decisions found, even if they are not formalized into a separate design system. If the sources are insufficient, ask the user whether there is a ready foundation; do not declare it absent only because it was not provided.

### Project from scratch

If there is no ready foundation, offer the user two paths and recommend one with a brief justification for the task:

- An own implementation without a ready UI library: HTML, CSS and JavaScript or the agreed stack of the project.
- A ready UI framework or component library: propose a suitable option, explain what can be reused and what revisions will be required.

Take into account the scope of the interface, the speed of launch and further development. Obtain the choice before implementing dependent decisions; do not ask again if the user has already explicitly chosen an approach. Choosing a framework does not by itself mean agreement with all of its decisions: resolve divergences with the skill rules by the procedure below.

With an own implementation without a design system and UI framework, immediately propose including two related deliverables in the work:

- Documentation of the emerging design system: base values of colors, typography and spacing, components and states, usage rules, agreed exceptions.
- A demonstration page of the accepted decisions: real components, their variants, states and examples of interactions.

After agreement, create them together with the interface and update them as decisions are made. Use the same styles and components in the demonstration as in the product. Record the decisions actually made; the scope of the documentation and examples must match the current project.

If there are interactive elements, record their types, attributes and states in the design system per the [interaction rules](interactions.md). Palettes and examples of buttons without a connection to the expected behavior are not enough.

### Conflicts with an existing or chosen foundation

For the design system, ready project decisions and the chosen UI framework, one procedure applies. On a specific contradiction with any rule of the skill:

1. Show the divergence: what is accepted in the design foundation, what the skill proposes, how the decision can be corrected and what the change will affect. Ask directly: "Keep the current decision or correct it per the skill rule?" Until the answer, do not change the disputed decision; continue independent work.
2. As a separate next question, propose a mode for the future: "Clarify new contradictions or always give priority to this design system?" Ask questions one at a time. Do not repeat answers already received; a choice for one case does not by itself establish a permanent mode.

In the clarification mode, ask only about new unresolved contradictions. In the design system priority mode, follow it without repeated questions; apply the skill rules to matters it does not define and where there is no contradiction. Explicit new instructions from the user can change the chosen mode.

Tie the permanent choice to the specific project and design system; do not carry it over to other projects. Save the explicitly chosen mode and the agreed exceptions in the available project notes suitable for later reference, and take them into account before new questions. If such saving is unavailable, state the limits of remembering.

In these questions and settings, the chosen UI framework is also considered a design foundation: name it explicitly and tie the mode specifically to it.

### Check

- The existing design foundation has been studied; real contradictions are resolved per G-07. Check the other rules taking into account the agreed exceptions and the priority mode.
- For a project from scratch, the choice of an own implementation or a UI framework is agreed. With an own implementation without a ready foundation, documentation and a demonstration page are proposed; if the proposal is accepted, they are created and match the interface.

## G-08. Components and a single place for edits

If a block appears in the interface two or more times and performs the same function, implement it as one reusable component. Do not copy its markup and logic; pass the differing data and the necessary variants through parameters. The goal is to make shared changes in one place and get them in all instances of the block. A single shared CSS class with copied markup is not enough.

Always separate the site header and footer into separate components, even on a one-page site where each of them is used only once. The page must include these components rather than contain their independent hardcoded implementation.

Use the mechanism of the accepted stack: a component, an included template or a similar method with a single source of implementation. The rule applies to source code: the resulting HTML may contain markup generated from components at build time or on the server; it does not require mandatory generation via JavaScript in the browser.

### Check

- Repeated blocks with the same function use a shared component; an edit to its implementation applies to all instances.
- The site header and footer are included as separate components, including on a one-page site.

## G-09. Interface images in presentational content

To show an interface as an illustration in a landing page, portfolio or other presentational material, use an image of the real interface. Before taking and embedding a screenshot on your own, obtain the user's confirmation: name the interface or page and the place of use. Do not consider a general request for a landing page as permission to capture. Use an already provided screenshot for this purpose within the agreed limits; do not ask again about an action for which permission has already been obtained.

Do not generate images on your own initiative. Generation is permissible only at the user's explicit request for it; the absence of screenshots is not such a request. While there is no confirmation for an image, continue independent work and leave the example without an illustration, without replacing it with an invented screen.

Do not build an invented interface inside the page for such an illustration: panels, tables, cards and pseudo-controls made of HTML/CSS, SVG or canvas do not replace an image. A snapshot of a self-built invented mockup is also not a way around the rule. Do not present a generated concept as a screenshot of an existing product.

The scope of the rule is illustrations. Implement the functional interface of the product itself and the active components of its design system with the means of the chosen stack.

Check permission, the dimensions of derived assets and the sharpness of any images per IM-01 from the [image rules](images.md).

### Check

- Interface illustrations are represented by images; invented screens and pseudo-controls are not built instead of them.
- Taking a screenshot on your own and using it are agreed; image generation is not started without the user's explicit request.
