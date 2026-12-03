# Interactive elements

Read if the interface has links, navigation, buttons, disclosure of content, other actions, or elements whose display depends on a server response. Take into account proximity to context and information before the action per the [core rules](core-theses.md). For roles, placement, labels, width and styling of buttons, use the [Buttons](buttons.md) section. When implementing repeated components, a header or a footer — [G-08](design-foundation.md). When entering or submitting data, additionally read the [form rules](forms.md).

If icons are used, including transition markers and glyphs inside buttons, or a universal action such as disclosure of content or closing a window needs to be denoted, use the [icon rules](icons.md). Determine the choice of a label-less icon or a combination of icon with text by IC-05.

## I-01. Element type is determined by the result of the action

Before choosing the styling, determine what will happen on activation. Distinguish at least the following types:

| Type | Expected behaviour | Example |
| --- | --- | --- |
| Transition to another page or resource | Opens other content; account separately for the current or new tab | Project site, document |
| Anchor link | Moves to a place in the current page | Section menu, "Back to top", go to contacts |
| Local action | Changes the state of the current interface without navigation | Expanding a case study, opening a modal window |
| Call of an external handler | Passes the action to another application or a system handler | Mail link, call |

The user must understand the expected result before pressing. Use the name, context and consistent styling; add special markers per I-04, formulate button labels per [I-08](buttons.md). In the familiar navigation of the header and footer, the context and item names make it possible to do without a separate designation of anchors. Opening a mail client is not equivalent to a transition to a contact block.

Use the appropriate semantics: a link with an address for a transition, a native button or a suitable control for a local action; for disclosure, `summary` inside `details` is acceptable. A call to action (CTA) denotes a role in the flow, but does not replace the type of behaviour.

## I-02. System of variants and states

Before reusing controls, fix in the design system the correspondence: **behaviour type → component or its variant → visual features → states**. Show these variants in the component catalog. For each type, define the applicable states: default, hover, visible focus, press, disclosure or unavailable.

For elements that depend on the server, provide for waiting and result states up front per I-10.

Style the same behaviour in the same context the same way. Differences by context and importance are acceptable as explicitly defined variants: for example, an anchor in a menu and a main anchor CTA. They must retain the recognizability of their behaviour. Do not invent separate link styling for the footer, a card or a menu without such a rule.

Separate the action type from its visual importance. The same fill on two main CTAs does not by itself explain the difference between scrolling the page and launching a mail client. Different HTML tags alone are also insufficient: the features must be noticeable to the user. Reuse the approved variants per G-08, keeping states consistent across the whole interface.

## I-03. Static text does not look interactive

Step numbers, labels, categories and other static elements must not repeat the combination of features by which links or buttons are recognized in this interface. If blue text denotes an interactive action, do not style static numbers the same way just for emphasis.

Check distinguishability in the default state, without hover and on a touch screen. Take into account colour, context, name and shape of the control. Styling rules for links — I-04. Do not turn a static element into a clickable one just to justify its styling.

## I-04. Links without underline and exact markers

Style links in the interface without underline, distinguishing them by colour. Do not bring the underline back on hover; preserve the distinguishability of text and links, a noticeable hover state and visible keyboard focus.

Navigation in the header and footer is a separate contextual variant: the familiar placement and item names already show their purpose. Underlines and special arrows for anchors are not needed here. The colour may follow the accepted navigation styling; reuse this variant consistently.

The diagonal arrow `↗` denotes opening in a new tab. Add it only with the corresponding behaviour and inform assistive technologies about the new tab. Do not put the arrow just because the link leads to another page or an external site; do not open all links in new tabs for the sake of the marker. An external handler, for example a mail client, has its own designation per I-01.

## I-05. Animation of spatial changes

If a user action expands, collapses or pages through content, always show a quick, unobtrusive transition so it is clear what changed and where. Animate the change of size or position itself and the related movement of neighbouring elements; a text fade alone does not correct an instant layout jump.

Do not add a delay before the response, decorative repetitions or motion that does not explain the action. A repeated press during the transition must correctly change its direction, without a queue of animations and a stuck intermediate state. With the system reduce-motion setting, shorten or disable the spatial animation, preserving a clear result and keyboard control.

When the visibility or position of an element is directly controlled by scroll distance, use motion together with scrolling without additional time-based animation. For the returning header and the appearance of the "Back to top" button, apply N-01 and N-02 from the [rules for navigation on long pages](navigation.md).

## I-06. Visited links: a single colour by default

By default, do not distinguish visited links with a separate colour. In the same context and interaction state, a visited and an unvisited link look the same. Check that the browser or the component library does not add a different colour automatically. Keep hover, focus states and the designation of the current section: they report something other than visit history.

An exception is acceptable rarely and only according to the meaning of the task: the user sequentially goes through a given set of sections and must distinguish where they have already been and where they have not yet gone. For example, this may be a one-time list of pages for initial familiarization, in which the very fact of a visit helps navigate progress. Before applying, explain what specific task the distinction solves. The mere presence of links, a rubricator or a list of actions is not grounds for an exception; in news feeds, ordinary catalogs and navigation menus, apply a single colour.

Do not pass off a visit as reading, acceptance of terms or completion of an action. If the flow requires knowing the result of work, the colour of a visited link does not replace the actual completion status. Record a justified exception for a specific component and flow in the design system per I-02.

## I-09. Copying data for transfer

Next to data that the user needs to transfer to other fields or applications, add a copy button. For example, it is appropriate for a promo code, banking details or an identifier used in the next step. Do not make the user memorize the value, retype it or select the text manually; the general principle is G-19.

The button must copy exactly the needed value without neighbouring labels and decorative symbols. Clearly confirm the actual success; if copying failed, report it and keep the ability to select the text manually. With several values, designate the scope of each button so that it is clear what will be copied.

## I-10. States of elements that depend on a server response

At design time, lay in waiting and result states for all elements whose display or availability depends on a server response: buttons, fields, lists, tables, cards, metrics and other components. Provide for the applicable states of initial loading, refreshing, ready data, empty result and error. Do not limit this work to a spinner on the submit button.

When a request starts, immediately show waiting in the context of the affected element: for example, an indicator with clear text on the button, a skeleton of the loading block or an update status of the list. Choose the method by component, preserving its dimensions and context where possible. Old data during a refresh must not look like an already confirmed new result. For a progress bar, apply G-17.

Make the button that starts an operation unavailable for a repeat launch immediately after the start of an admissible action until the request completes. The protection must work on click, activation from the keyboard and a repeated invocation of the action; a request to "press once" does not replace it. Also block actions that need a response not yet received, while keeping independent parts of the interface available. Clarify form submission per F-03.

After the response, show the actual result and the current availability of elements. On error, end the waiting state, explain the problem and the way to continue per G-06; a retry must be available if it is applicable. When request parameters change, a stale response must not substitute the result of the new choice. Pass waiting and the result to assistive technologies; animation must not be the only sign of state.

## I-11. The whole area of a menu item is available for pressing

For a menu item, make its whole container active, including the padding around the text and icon. The user must get the same result when pressing the label and the free space inside this item. The hover highlight and visible focus must denote the same area, not only the text.

For a transition, use a link occupying the whole item; for a command — the corresponding interactive element per I-01. Preserve keyboard operation and one clear activation area. Extend it within a single item, without capturing neighbouring items or the whole menu list.

For context and other pop-up menus, apply [G-22](layout.md): the menu must be displayed in the correct top layer without being clipped by parent containers.

## I-12. Hover does not stick after menus and windows close

Prevent a stale hover highlight from being retained after interacting with a context menu, a pop-up or a modal window. For example: the user hovered the pointer over a table row, opened its context menu, moved the pointer off the row and closed the menu — the row's hover must go out without additional mouse movement or a click. If after closing the pointer is really over an available element, ordinary hover is acceptable.

Separate hover, keyboard focus, selection of an element and the designation of the object for which the menu is open. If the row context needs to be kept while working with the menu, use a separate state tied to the open menu and remove it on close. Do not leave it as a permanent hover and do not remove the real selection or visible keyboard focus in order to eliminate the highlight; a forced `blur()` does not replace fixing the hover state.

For ordinary hover, prefer CSS `:hover` without a duplicating flag in JavaScript. If hover is controlled by code, do not rely only on `mouseleave` or `pointerleave`: the provided close paths and the unmounting of the menu or window must clear the temporary state and align the highlight with the actual pointer position and the availability of the element. Lay this behaviour into the shared component up front so the error does not repeat for every row or button.

## I-13. Keyboard shortcuts for frequent professional actions

In professional interfaces, create keyboard shortcuts for frequently used actions: take into account frequency per [G-10](scenarios.md) and mode of work per [G-11](scenarios.md). Choose commands whose acceleration helps repetitive tasks; do not assign a combination to every element regardless of its usefulness. Keep access to the action through ordinary interface elements.

Use combinations familiar to the platform, check for conflicts with the browser, the system and neighbouring commands. Determine the scope by the active screen, editor or component; combinations must not trigger accidentally while typing text. For commands made only of printable characters, provide for disabling, reassigning with a modifier, or working only when the corresponding component has focus — see [WCAG 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html). Invocation by a keyboard shortcut must account for the unavailability of the action, protection from a repeat launch and confirmations on par with pressing a button.

Show the actually working combinations next to the corresponding commands in menus and in tooltips; the designations must match the platform. Store the command and its combination consistently so the hint does not diverge from the handler. Record the combinations and their scope in the design system.

On mobile viewports, always hide all information about keyboard shortcuts: combinations in tooltips, menu items, button labels and help blocks. Follow the mobile layout accepted in the project, without a universal pixel threshold; check both the initial open and the width change. What is hidden is the designation of combinations, not the actions themselves or explanations of their meaning. A narrow viewport by itself does not require disabling working combinations when a hardware keyboard is present.

## Check: interactions

- Every element is assigned to a type by the result of the action; transition, anchor, state change and external handler are distinguishable before pressing.
- The documentation and the catalog have variants by behaviour types and their applicable states, not just a set of different buttons.
- Identical flows use shared components; contextual variants are provided by the system and retain a clear meaning.
- Next to data for transfer there is a clear "Copy" button; the clipboard contents, the correspondence to the selected value and reliable feedback on success or error have been checked.
- For all elements that depend on the server, the applicable states of loading, refreshing, result, empty response and error have been checked. Waiting is noticeable immediately, a repeat launch of the operation is protected, independent actions are available, a stale response does not change the new choice.
- In a menu, pressing the text and the padding inside one item performs one action; the active area coincides with the highlight and focus, works from the keyboard and does not extend to neighbouring items.
- Per I-12, the flow "hover → open menu or window → pointer outside the original element → close" has been checked by all provided methods: Escape, click outside, close button, choosing an action. The stale hover disappears without the next mouse movement; re-hovering works. The close with the pointer over the element and keyboard operation have been checked separately: the current hover, visible focus and real selection are preserved according to their meaning.
- For frequent actions of a professional interface, keyboard shortcuts are implemented. The platform, the scope, the absence of accidental triggering while typing text, the correspondence of hints and compliance with unavailable states and confirmations have been checked. On mobile viewports, all designations of combinations are hidden, including after a width change; the actions themselves and semantic explanations are available.
- Static numbers and labels do not look like links; actions are recognized by styling, names and context without hover.
- Links have no underlines, navigation anchors in the header and footer have no extra arrows; visible focus is preserved. The `↗` marker matches the actual opening of a new tab.
- Visited and unvisited links of the same type have the same colour in the same state. Exceptions are justified by the task of tracking visits; transition history is not mixed with the current section or the completion of actions.
- Real actions have been checked: the anchor leads to the right place, disclosure changes the state, and the label of an external action matches the application or resource being invoked.
- Expansion, collapse and paging have a short clear transition in both directions; repeated actions do not cause jumps or a queue. The keyboard and the reduce-motion mode have been checked.
