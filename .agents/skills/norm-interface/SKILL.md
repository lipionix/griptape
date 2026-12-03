---
name: norm-interface
description: "Norm Interface — rules for designing, auditing and revising interfaces (Egor Kamelev). Use whenever designing, building, reviewing, auditing or fixing any UI, screen, flow, form, table, modal, navigation, copy or component, to avoid generic AI slop and produce a usable, honest interface. Load references/<topic>.md by the reading map."
---

# Norm Interface

A reference of interface rules. The author of the skill and methodology is Egor Kamelev. Source: https://normvibe.ru/norminterface/

Work by the map below: do not read all sections in a row, open `references/<topic>.md` only by the condition of the task.

## Common entry

Start with the request, previous answers and available project materials. First find in them the answers for the five forks. Clarify in the dialogue only the gaps that change the choice of branch, the scope of work or the nearest decision.

| Fork | What to find out independently | When and how to ask |
| --- | --- | --- |
| 1. Initial state | Establish separately whether the product exists and whether it has the needed function. A completely new flow can appear in a working product. | If the state of the function is unknown, ask "How does the buyer get the file today? Is that possibility already in the account?" The answer will show whether there is an active flow that is to be studied. |
| 2. Expected result | Determine what is commissioned to be done and in what form the result is needed — a discussion, a proposal, a mockup, an implementation or a report. Choose the branch by the table below. | If "redo the account" allows several tasks, ask "Do you want to understand the cause of the difficulty, improve the existing action or give the buyer a new possibility?" |
| 3. Boundaries | Establish what is being discussed — an element, a group, a screen or a whole path. | If the scope changes, ask "Are we looking at the link on the purchase page or the whole path from the email to receiving the file?" If the place of failure is unknown, take the boundary of the person's task. |
| 4. Constraints | Find the accepted decisions and explicit requirements. Distinguish the current structure of the product and the commitments that must be preserved. | If the choice depends on a constraint, ask "Must the file still be delivered in the account or is delivery from the email acceptable?" Pass the answer into the chosen branch. |
| 5. Sufficiency of materials | Determine which part of the task the available information, mockups, code or working interface allow to be done. | Request specific material if it is needed for a conclusion. For example, "The screenshot shows a link. Is there a click recording or a test page where the result can be checked?" Continue the available part, stating the boundary of the check. |

| What needs to be done | Where to go |
| --- | --- |
| Determine how a new interface or a new function will work, including inside an existing product | [Design](references/design.md) |
| Change an existing decision, propose a specific improvement or rework an implementation while preserving behavior | [Revision](references/revision.md) |
| Evaluate an available interface, mockup or prototype, sort out a complaint or check a requirement | [Audit](references/audit.md), AUD-01–AUD-05. The result is a report. An instruction to "fix" a rule here means a recommendation. |
| On the request "check and fix", first establish the problems, then eliminate them | [Audit](references/audit.md), then [revision](references/revision.md) by the remarks within the boundaries of the request. |

Pass into the chosen branch a brief statement of the task — the object, the initial state, the expected result, the boundaries, the constraints and the substantial open questions. If the request is unambiguous, immediately proceed in the specified format. Carry out a request to discuss a decision in the dialogue. A normal check of one's own result is part of design and revision. Take the requirements common to the branches for agreements, recording sources and checking the result from the [work and check procedure](references/workflow.md). Turn to topical rules as the subject of a decision or a check appears.

## Choosing sections

For any UX/UI task, read the seven [core rules](references/core-theses.md). Apply the conditions of the map to the requested change or the checked flow. When reading by identifier, read the rule in full from its heading to the next second-level heading or the end of the file. Take into account the exceptions and the items of the final check of the section that relate to the rule. Follow dependencies when the decision or conclusion depends on them. If the file output is truncated, finish reading the chosen text.

The paths in the map are given from the skill folder. If a link does not open, open the file by its path and find the rule by its identifier. If the needed file is unavailable, request it from the user and state which conclusion depends on the reading.

### Situational rules

| When to read | Full rule and checks |
| --- | --- |
| Labels and values are placed apart on a line or may diverge when the width changes. | [G-02](references/elements.md). The connection of separated labels and values |
| The width of a button is being chosen or checked, including in an adaptive layout. | [G-05](references/buttons.md). Button width |
| An input, upload or other operation error is possible and the user will need an explanation and a next step. | [G-06](references/elements.md). Problem and next step |
| Code for a repeating same-type block or the site header or footer is being implemented or checked, even in a single instance. | [G-08](references/design-foundation.md). Components and a single place for edits |
| A product screen is planned to be shown as an illustration in a landing page, portfolio or presentation. Read before choosing the image method. | [G-09](references/design-foundation.md). Interface images in presentational content |
| It is being decided which functions to show immediately, move deeper or place nearby. Take into account frequent, rare and urgent actions. | [G-10](references/scenarios.md). Frequency of use and placement of functions |
| Different roles or group tasks are being considered, or a function needed only by part of the audience. | [G-13](references/scenarios.md). Functional differences of audiences and compatibility of functions |
| The visual hierarchy of a screen, a group or a separate accent that changes the order of attention is being chosen or checked. | [G-14](references/elements.md). Agreed accents and sequence of attention |
| A pinned panel appears, or the content of a page or component may continue beyond the visible edge along any axis. | [G-15](references/layout.md). Content beyond the boundaries of the visible area |
| A person performs one task in several consecutive steps. Read when defining the steps, even before the indicator appears. | [G-16](references/scenarios.md). The total number of steps in a sequential flow |
| After launch the system continues an operation and its start, progress or completion needs to be shown. | [G-17](references/scenarios.md). Start and completion of the progress bar |
| The remainder of space, time, credits or another resource affects the choice or performance of the current action. | [G-18](references/scenarios.md). Explicit remainder of the available resource |
| A person can change the local state of the interface, for example make a choice, apply a filter or change a setting. | [G-20](references/scenarios.md). Return to the initial state |
| The dimensions of a page or container, a panel, nesting, scale or the amount of data affect what fits. Also read with excess scrolling. | [G-21](references/layout.md). Scrolling only with a real lack of space |
| An element expands over the content, for example a tooltip, menu, submenu, dropdown or popover. | [G-22](references/layout.md). Popup elements are not clipped by containers |
| A component has a rounded surface behind which the background of the wrapper, parent or scrolled content is visible. | [G-23](references/layout.md). Background behind rounded corners |

### Topical sections

**Editing only the visible label of an existing button.** Start with [I-08](references/buttons.md) and establish the actual result of the click. If it is important for the wording to distinguish a transition from launching an operation, read [I-01](references/interactions.md). From typography, choose the rules by the line itself. For example, for "Go to payment", [TXT-02](references/typography.md) applies; for a label with a changing quantity, also TXT-08. After substitution, check the line breaks and visual connections per G-01. If only a text variant is requested, state this check for the implementation. If the behavior, role or layout of the button also changes, pull in the rules for that part of the work.

**Audit of a specific flow.** Choose by the map and the headings the rules that help answer the audit question. Take into account the elements and states needed to perform the task, even when the expected element is missing. Include an adjacent component if it participates in the path, hinders the action or affects the interpretation of the result. For a general overview, consistently apply the map to all flows within the agreed boundaries.

The conditions in the table refer to the part of the interface that is commissioned to be changed or checked. For editing a single label and auditing a specific flow, read the individual applicable rules with their checks. In other cases, read the chosen topical sections in full.

| When to read | Section | Rules |
| --- | --- | --- |
| The interface has text, numbers, dates, labels or indicators next to text | [Texts and typography](references/typography.md) | TXT-01–TXT-18 |
| There are links, navigation, buttons, local actions or elements that depend on the server response | [Interactive elements](references/interactions.md) | I-01–I-06, I-09–I-13 |
| The role, placement, label, width or presentation of buttons is being chosen or checked | [Buttons](references/buttons.md) | I-07, I-08, G-05, I-14 |
| The interface has lists, including any tables with elements | [Lists](references/lists.md) | L-01 |
| There is a long page, a list with loading or page-by-page navigation | [Navigation by pages and lists](references/navigation.md) | N-01–N-05 |
| Interface development begins, a general audit of a web interface is being conducted, or the name, logo, favicon or their behavior is within the boundaries of the task | [Name, logo and favicon](references/branding.md) | BR-01–BR-03 |
| Icons are used or planned in the interface, or there are universal actions such as expanding content or closing a window | [Icons](references/icons.md) | IC-01–IC-05 |
| There are hints on hover or focus, explanations of icons or expansion of clipped text | [Tooltips](references/tooltips.md) | TT-01–TT-06 |
| The interface has images, screenshots, previews or background images | [Images](references/images.md) | IM-01 |
| The project stores user data; there is deletion, an archive, a risk of information loss or an editor | [Data protection](references/data-protection.md) | DP-01–DP-06 |
| There is an editor or settings whose result needs to be evaluated visually | [Editors and preview](references/editors.md) | ED-01 |
| Designing or checking a data table | [Tables](references/tables.md) | T-01–T-08 |
| There is input, selection, editing or submission of user data | [Forms](references/forms.md) | F-01–F-19 |
| There is a submission or data-saving form, a notification about the result of an action, or toasts | [Notifications and toasts](references/notifications.md) | NT-01–NT-06 |
| There is a modal window | [Modal windows](references/modals.md) | M-01–M-06 |

For a mixed screen, take into account all elements and dependencies within the boundaries of the task. Forms also apply to a single field, filter or setting. If in the course of work a new component, flow or state is identified that affects the result, return to the map and supplement the questions and requirements before the dependent decision.

## Extension

The base is designed for various areas of the interface: tables, typography, forms, shared elements, modal windows, toasts, tooltips and other components and flows. Only the already filled sections are included in the map. When replenishing the author's base, distinguish the rules agreed by the author from the requirements of a specific project and the agent's proposals.

Each rule has one main place of storage and a stable identifier. Add a new section with a clear reading condition to this map. Refer to shared rules instead of copying them. Do not load neighboring sections only because they exist, and do not create empty sections for the future.

For a new or refined rule, explicitly state the condition of application, the required action or result, the method of checking and the permissible exceptions. Preserve the meaning, the mandatory nature and the exceptions of the existing expertise when changing the structure. If a rule introduces a question to the user or an agreement, update the corresponding table in the [work procedure](references/workflow.md), leaving the details in the topical section.
