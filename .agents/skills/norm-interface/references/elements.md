# Interface elements and composition

Required reading for UX/UI — [seven basic rules](core-theses.md). Here are detailed rules for individual elements and their composition. Choose them by the [reading map](../SKILL.md) and read them together with the checks under the same ID.

## G-01. Proximity and semantic grouping

Objects related by meaning must read as a group, clearly separated from other groups. Account for nesting: an element belongs to its local group, and that group belongs to its parent. When reading sequentially top to bottom and left to right, there must be no questions about what an element refers to.

### How to apply

1. Determine semantic groups and their nesting before choosing spacing and styling. For example: form → section → field → label, control and hint. For each action, determine its scope separately: field, section or the whole form. Make a whole-form action, such as "Sign up", a separate group of form actions; it must not visually attach to the last section. Group a local action with the content it refers to. Do not add a container just because the elements are technically wrapped in one component.
2. At each level choose the primary way of separating neighbouring groups: **distance**, **tinted surface** or **container with a border**. Different levels may use different ways.
3. If spacing is the grouping method, connections within a group must be noticeably stronger than connections with neighbours. The label must be clearly closer to its field than to the previous one. A section heading must belong to the content that follows it, and a hint or error to its field. Account for both vertical and horizontal neighbourhoods.
4. By default use one method for the same grouping boundary. Do not add a tinted surface and a border at the same time, or a large outer gap, if they repeat the same function.
5. Normal inner and outer padding on a tinted surface or bordered container is acceptable. Duplication occurs when an additional large gap by itself already separates the same group. The tinted surface of a parent group and the distances between its child groups solve different problems and are not duplication in themselves. An input border denoting the control is also not the same as an additional border of a semantic group.
6. Combine methods for one boundary only in extreme cases: the complexity of the interface creates a specific grouping conflict that cannot be resolved with one method. First try changing the distances, the structure or the primary method. If the combination is necessary, briefly explain what ambiguity it removes.
7. Group a call to action with the text or object that explains why to perform it. The CTA must follow its context in meaning and be visually close to it — in landing pages, cards, empty states, modal windows and other parts of the interface. Do not push the text and the action to opposite edges of a wide block just to fill space. Proximity does not change the scope: a whole-form button remains a form-level group per step 1.
8. In step lists, the number, heading and description of one item must read as a single group. Do not isolate the description from the "number + heading" pair if such a subgroup has no meaning of its own. Differences in inner padding are acceptable as long as they support the connection of the whole item; separation of neighbouring items must be more noticeable than inner gaps.
9. If a list of questions and answers (FAQ) on a landing page uses horizontal separators, place them only between neighbouring items. Do not add a line above the first question or below the last "question + answer" item. For expandable answers, keep this styling both collapsed and expanded.

Do not turn specific spacing sizes or their ratio from a single example into universal standards. Choose them for the density, scale, existing design system and real readability of the interface.

### Check before delivery

- Look through the interface top to bottom and left to right: the belonging of every label, hint, error and action must be unambiguous.
- Check neighbouring elements, neighbouring groups and nested levels separately. With grouping by distance, inner and outer intervals must not create equally weighted connections.
- Check the visual belonging of actions: the primary whole-form button must read as a separate group of that level, not as a continuation of the last field or section. A separate wrapper in the code does not by itself provide visual separation.
- Check that one group is not separated by several methods at once without a concrete need. Do not confuse normal padding with a standalone separation method.
- When elements reflow and the width changes, re-check the connections: grouping must hold in the available interface states.
- Check the proximity of each CTA to the context that explains it separately on wide and narrow screens. A good mobile layout does not confirm that the desktop one is right.
- Check step lists as a whole: number, title and description belong to one item; inner padding does not create unjustified subgroups.
- In a landing page FAQ, horizontal separators, if used, are only between items; there are no lines above or below the list, including with answers expanded.
- Fix the violations found. If the actual result was not available for visual review, do not claim that a visual check was performed.

**Example of a mistake:** a label between two fields is at the same distance from the previous field and from its own field. **Fix:** move the label closer to its field and separate the resulting pair from the neighbour; then check how this local group fits into the form section.

### Check after changing text

- After text changes, visual connections and reflows have been re-checked.

## G-02. Connecting distant labels and values

If a label and a value are placed so far apart that their belonging to each other is hard to trace, add a visual connection between them. The user must confidently match each label with its value when reading a row and moving to the next.

Choose a suitable method: a dotted line between the label and the value, a horizontal row separator, or row highlighting on hover, if the flow allows relying on it. Hover highlighting suits interaction that implies a pointer; for a touch screen and reading without hover the connection must also remain clear. Do not add all methods at once without need.

A connecting line denotes a connection within a row. When choosing styling, distinguish its function from the separation of the whole group per G-01. Do not add a line automatically to every pair: it is needed where the connection is lost without it. Check long labels, reflows and width changes; the decorative dotted line must not get into the spoken text.

### Check

- Every distant label–value pair can be confidently matched, including on a narrow screen and with text reflows.

## G-03. Information before action

Present information in a sequence that allows preventing an error, extra work or a destructive action in advance. The user must learn a condition or consequence before the action it affects.

Place the necessary condition before the relevant input or confirmation, next to the decision point. This order must hold visually and when read by a screen reader; account for the document order and the programmatic relationships of elements, not just CSS positioning. Do not consider a violation fixed if the warning is available only after the user has already performed the action being prevented.

For example, the possibility to skip a field must be clear when reading its name, and a significant irreversible consequence before confirming the action. Do not add warnings about hypothetical risks: keep information that actually changes the user's decision.

### Check

- Significant conditions are known before the relevant actions, including when read by a screen reader.

## G-04. Information useful in the current context

Show additional information only if it helps the user understand the situation, orient themselves, make a decision or perform an action at the current step. This applies to annotations, explanations, reference information, statistics and counters, not only to text under headings. The reliability and availability of information are not in themselves a reason to output it in the interface.

Before adding, check two independent reasons to remove information:

- It is obvious from the current interface or already known from the previous context and not needed in front of the eyes for the current action per G-19. Rely on a known flow, do not invent previous screens.
- It may be new, but does not help solve the current task. Name the concrete benefit: what the user will understand, choose or do thanks to this information. If there is no such benefit, do not show it "just in case".

By default do not accompany headings with annotation subheadings. The exception is information critically necessary right here for understanding, choosing or acting correctly. Do not add text to fill space, repeat the heading, describe an obvious action or imitate care.

Before adding a subheading, label or explanation, determine what missing information they convey. If the text merely names an already obvious element — "Search", "Filters", "Entry type" — remove it. These words are not forbidden in themselves: assess their benefit in the specific context. Whether visible field labels are necessary and the exceptions for search and toggles are determined by F-11 from the [form rules](forms.md); do not extend these exceptions to all fields.

If without an explanation the user still understands the task and can act correctly, remove it. Give necessary information in the minimally sufficient amount at the decision point per G-03. This is not a ban on instructions, significant conditions, error messages or useful counters: for example, the number of search results helps assess the query, and the number of table records per T-07 — the size of the shown selection. If you show a number, its label and counting scope must unambiguously correspond to what the user sees.

**Examples:**

- Remove "Online · 30 minutes" under the heading of a booking form if the format and duration are already known from the flow and do not require a new decision on this screen.
- Do not show the total number of rules and sections in a reference if the current task is to find and read a rule, and these numbers do not help do it. The label "9 sections" next to a menu of ten items also creates ambiguity if one of the items is excluded from the count for no clear reason.

### Check

- Every annotation, auxiliary label, reference item and counter has a concrete benefit at the current step. The removal check is done: the text is removed if without it the purpose, scope and necessary conditions remain clear, taking F-11 into account. Labels of useful counters unambiguously explain what is counted; no extra headings for indicators have been created per T-07.

For auxiliary texts, perform the removal check per G-04: establish whether the purpose, scope and necessary conditions remain clear without the text. Follow F-11: check search empty and filled, the toggle when the selection changes; the absence of a visible label does not cancel the accessible name and does not permit hiding the necessary labels of other fields. For a counter per T-07, check whether an additional heading level has appeared because of it and whether the number matches the set after search or filtering. The mere presence of a label or indicator does not prove the decision is right.

## G-06. Problem and next step

In any error message, follow the order: **first — what happened or what is wrong, then — what the user can do about it**. The rule applies across the whole interface: at fields, in toasts, modal windows, loading messages and on separate error screens. Do not leave the user with a clear problem but no instruction on how to continue.

Speak the user's language: name their action, the affected object and a clear consequence. Do not replace the explanation with system jargon, a failure code or generic words "Error", "Oops", "Something went wrong". Technical details are acceptable as a supplement if they help this audience solve the problem or contact support, but they do not replace a clear message.

The instruction must relate to the specific situation and offer a doable action. For example, on a connection problem: "Could not submit the request. Check your connection and submit again — the data is still in the form." Choose the next step from known circumstances and the real capabilities of the interface; do not invent the cause of the error and do not promise that the data is kept if that is not ensured.

### Check

- Error messages in all parts of the interface are written in the user's language: first they explain what happened, then they give a concrete doable instruction. System codes and generic words replace neither the explanation nor the next step.

## G-14. Consistent accents and sequence of attention

Strive to give the page a clear starting point — an element that attracts attention first and helps begin getting acquainted with the content. This is a recommendation that accounts for the flow, not a mandatory requirement of a single focus of attention for every interface.

Avoid competing accents: several elements must not simultaneously pull attention in different ways — for example, with different bright colours, scale or motion — and make the gaze rush between them. Align the strength and styling of accents with the sequence of reading and actions. The rule applies to all noticeable page elements, not only buttons.

Repetition of an accent is acceptable when elements occur sequentially along the reading path top to bottom and left to right. For example, three blue "Submit request" buttons in different sections of a long page can support one flow. Styling these same buttons in different competing colours breaks the sequence of attention. Keep a single styling for repeating actions of one role; determine the proximity of each CTA to its context per G-01.

Keep the semantic differences of roles and states per [I-02](interactions.md) and [I-07](buttons.md) in the overall hierarchy. Check both simultaneously visible accents and their sequence during scrolling, including after a change of screen width.

### Check

- The starting point for getting acquainted with the page is clear where the flow needs it; a single focus of attention is not imposed on every interface.
- Accents support the reading sequence rather than competing with different highlighting methods. Repeating actions of one role are styled uniformly; simultaneously visible elements and the change of accents during scrolling and width changes have been checked.

## G-19. Needed context in front of the eyes

Do not rely on the user's memory where previously shown information is needed for the current decision or action. Keep relevant data, conditions and choices made in front of the eyes in the context of the current step. The user must not memorize a value from another screen, go back for it or restore a vanished instruction.

Repeating necessary information is justified by the task and is not considered superfluous just because the user has already seen it. Per G-04, keep exactly the current support for the action; do not duplicate the whole history and all product information. The necessity and persistence of field labels and hints, including the exceptions for search and toggles, are defined in F-11 from the [form rules](forms.md), and carrying data over with a "Copy" button — in I-09 from the [interactive element rules](interactions.md).

When an additional element appears, keep visible the context needed simultaneously with it: the source object, its value, the compared data or related actions. This applies to tooltips, contextual navigation, popovers, panels, notifications and other overlapping or pinned elements. Choose the position and layout so that the user does not have to close the element to read the needed information and then open it again. If the flow requires a modal mode, the context needed for the decision must be available inside it; do not require keeping the whole background visible regardless of the task.

### Check

- For the current action, the needed information and conditions are available in front of the eyes; the user does not have to memorize them from another screen or restore vanished hints. Additional and pinned elements do not cover the context needed simultaneously with them; reading it does not require closing and reopening the element. Only the context useful for this step has been repeated.
