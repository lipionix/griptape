# Tooltips

Read when designing and checking hover or focus hints, icon explanations and the disclosure of truncated text. Apply together with the [core rules](core-theses.md) and the [interaction rules](interactions.md). Determine the need for explanations per G-04; preserve the context needed for an action per G-19, and permanent labels and field instructions — per F-11 from the [form rules](forms.md). The requirement for icon tooltips is set by IC-01 from the [icon rules](icons.md).

## TT-01. Choosing between a tooltip and other explanations

Use a tooltip for a short additional explanation of an element: its value, action or metric. If several paragraphs, links, buttons or working with the content are required, choose a popover or another suitable component. An ordinary tooltip contains no interactive elements and does not take keyboard focus.

Choose a modal when the flow requires pausing work with the rest of the interface, per the [modal rules](modals.md). The importance of the explanation or a large volume of text is not enough for that on its own. On a touch screen, provide the ability to obtain the information per TT-06.

Identical flows must use one agreed component per G-07, G-08 and I-02. The presence of a tooltip in the framework does not exempt you from checking its behaviour, accessibility and placement in the specific interface.

## TT-02. Full text on actual truncation

Show a tooltip intended to reveal truncated text only when that text is actually truncated. Check the current rendering, not just the string length in the data; account for changes in width, zoom, font and the text itself. If the string fits in full, a duplicate tooltip is not needed per G-04.

Show the full version of exactly that text. Do not add along the way important information that needs its own place per G-19, for example a publication date needed to choose a record. This rule concerns revealing truncation and does not cancel a separate semantic explanation or the requirement of IC-01.

## TT-03. Attribution and readability of the hint

The connection between the tooltip and the source element must be unambiguous, especially in a dense group of icons or controls. If placement alone is not enough, add a small arrow to the element or highlight it. The arrow is not obligatory by itself; when the expansion side changes, it must keep pointing at the correct element. Preserving the needed context and placing the hint in the available area are defined by G-19 and G-22.

Choose a readable text style from the palette per TXT-04 from the [typography rules](typography.md). Do not automatically make the text smaller, thinner or less contrasty just because the tooltip is considered secondary. When space is short, reconsider the sizes, the content or the choice of component rather than degrading readability.

Check distinguishability against real backgrounds, including images and user content. If a tinted surface alone is not enough, use an outline or shadow that removes the specific blending with the background, taking G-01 into account. Do not add all separation methods at once by default.

## TT-04. Complete description of behaviour

For a shared component, fix the conditions for opening and closing, the delays, the attachment to the element or pointer, the behaviour when moving between neighbouring sources and the applicable animation. Choose values for the flow; universal milliseconds are not required. For example, when viewing neighbouring tools in sequence, tooltips can change without waiting again for the full delay.

Moving to another element must not leave the previous tooltip above the new hint or show a delayed result of an element already left. Agree the animation with I-05, and the conditions for keeping the hint while reading and for closing — with TT-06.

Show keyboard shortcuts in the explanation of the corresponding action per I-13 from the [interaction rules](interactions.md), including the mandatory hiding of the labels on mobile viewports.

## TT-05. Loading, empty content and a vanished source

Distinguish the absence of content from waiting for data. If the tooltip loads content, show a clear waiting state inside it, for example a spinner with the text "Loading…". Do not treat such a tooltip as empty and do not hide it just because the response has not arrived yet. For loading, result and error, apply I-10; a single spinning icon does not replace an accessible status message.

Do not open an empty shell if there is no content and no loading is in progress. If the absence of a result is itself meaningful to the user, show a meaningful empty state. On error use G-06; if buttons or links are needed to continue, choose a component per TT-01.

When the source element is hidden or removed, close its tooltip. A late response must not reopen a closed hint, attach to a new source or replace the current content. Recalculate the placement after loading per G-22.

## TT-06. Accessibility and time to read

For an interactive source, open the tooltip both on hover and on keyboard focus. Focus stays on the source; the tooltip does not replace its accessible name. Programmatically associate the text with the corresponding element so that it is available to a screen reader; for a web tooltip use the appropriate `role="tooltip"` semantics and a link via `aria-describedby`. Do not replace this association with a universal requirement to place the text before the control. Take accessibility into account from the start, without a condition about known screen reader users.

The user must be able to move the pointer from the source onto the tooltip itself without it disappearing, including across the gap between them. While the pointer is on the source or the hint, or the source holds keyboard focus, do not close the tooltip on a timer. Exceptions — explicit closing by the user, the source disappearing or the information becoming outdated. Provide Escape without moving the pointer and focus; after closing, do not open the hint again until a new deliberate hover or focus. These conditions rely on [WCAG 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).

On a touch screen, meaning must not depend solely on hover: keep the necessary explanation visible or provide an explicit disclosure on tap. Do not turn a static element into a button just to imitate a tooltip; a separate control is justified if it genuinely reveals the explanation.

## Check: tooltips

- Per TT-01, the chosen component matches the volume and the interactions; G-04, G-19, F-11 and IC-01 are applied without moving mandatory information into a hidden hint.
- The disclosure of truncated text appears only on actual truncation and updates after a change in text and sizes.
- In a dense group the source of the hint is clear; the text is readable and the background distinguishable. The general checks G-19 and G-22 are done, including long content and loading.
- Delays, movement between neighbouring elements and animation are agreed; after fast movement no stale tooltips remain.
- Loading is distinguished from an empty result; error, late response, closing during a request and removal of the source are checked. There are no empty shells and no reopening of a closed hint.
- Hover on the source and on the tooltip itself, passing through the gap, keyboard focus and Escape are checked: there is enough time to read, and focus is not intercepted. The programmatic association and screen reader announcement, and access to the explanation on a touch screen, are checked.
- Check I-13 is done: the shown shortcuts work, and on mobile viewports their labels are hidden without losing the explanation of the action itself.
