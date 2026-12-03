# Audiences, functions and flow progression

Read according to the map in the [main skill file](../SKILL.md). Each section from a G heading to the next heading of the same level contains the full rule and its checks.

## G-10. Frequency of use and placement of functions

The list of functional requirements does not determine the set of permanently visible elements on a screen. When placing functions, consider how often they are needed by the user in the flow under consideration. Make frequently used actions available in the main working context; by default, move rarely used ones to the next appropriate interface level so that they do not take up attention on every screen.

Keep a clear path to a rare function: it must be located in a logically expected place, with a clear name. An additional level is justified by unloading the main flow; do not add transitions just for the sake of hiding. Keep the proximity of an action to its context per G-01.

If a rare action remains on the screen, place it away from the zone of frequent clicks: the user must not accidentally launch another flow when repeating a habitual action. This applies to any interactive elements — buttons, links, icons, menu items and other controls, especially actions with undesirable consequences of accidental triggering. Choose the distance based on the actual hit areas and preserve it when adapting the interface; a single difference in color is not enough. The placement of danger buttons within an action group is defined in [I-07](buttons.md).

Exception to moving rare functions to the next level: if a delay in finding a rare action can lead to significant consequences, ensure it is noticeable and quickly accessible at the moment the need arises. For example, show the stop of an erroneously started bulk import next to the progress for the duration of the operation. Such an action does not have to permanently occupy space outside the corresponding state.

For example, if deleting individual catalog objects is used rarely and mass cleanup is not part of the working flow, the action can be left in the edit form of an existing object and removed from the list and the context menu. This is an acceptable option for the described conditions, not a requirement to always hide deletion. With regular or mass work with deletion, such placement needs to be reconsidered.

Do not determine frequency only by the name of the function: deletion is not automatically low-frequency. Distinguish information about the flow from the agent's assumptions; do not present an unknown frequency as an established fact.

### Check

- The visibility and placement of functions take into account the frequency of their use in the flow under consideration; the screen does not repeat the entire list of functional requirements.
- Moved rare functions retain a clear search path; frequent and mass actions do not require repeated unnecessary transitions.
- In the zone of frequent clicks there are no neighboring rare actions that are easy to trigger accidentally; the distance between hit areas is preserved when the width and layout change.
- Rare actions whose search delay can lead to significant consequences are noticeable and accessible in the required interface state.

## G-11. Interface usage mode

Before designing, clarify how the audience will use the interface, relying on its profile per G-12. Ask the question in plain language: **"Will these users work with the interface regularly, or turn to it once or rarely?"** If the answer is already explicitly given in the task or previously agreed for this project, use it without asking again. Determine the mode separately for each audience and flow if they differ within the product. Save the chosen modes in the project context and take them into account in subsequent decisions about structure, density, function placement, explanations and sequence of actions.

| Mode | For whom and when | Design priority |
| --- | --- | --- |
| For regular work | A defined audience uses the tool daily or constantly returns to work tasks; over time it learns the functions and their placement. Example — Photoshop. | Speed and quality of performing repetitive tasks. High density and many available tools are acceptable when they help this audience work; frequent actions must not require unnecessary transitions. |
| For one-off or rare use | A person comes once or several times and may never return. Typical examples — landing pages and promo pages. | Maximum clarity on first acquaintance, a logical and obvious sequence of actions. Do not count on product training and memorizing function placement between visits. |

The mode describes the nature of use, not the quality of the interface or the merits of the audience. High density for regular work must be justified by the tasks; do not make the interface complex just to belong to this mode. Ensure the clarity of a rare flow through structure and sequence, while preserving rule G-04 about the absence of unnecessary explanations.

Distinguish the regularity of working with the product from the frequency of an individual function: a daily work tool also has rare actions. Apply G-10 in both modes, including the exception for urgent actions with significant consequences. The choice of mode does not cancel the other applicable rules of the skill.

### Check

- The usage mode is determined for the relevant audiences and flows: regular work supports the speed of repetitive tasks, one-off or rare use — clarity without prior learning.

## G-12. Target audiences, usage conditions and goals

Design any interface based on target audiences. Before design decisions, collect information relevant to the task for each audience: first from the available project materials and previous answers, then clarify what is missing from the user. Do not substitute unknown facts with guesses.

If the user cannot yet describe the audiences and their goals, propose preliminary hypotheses. Explicitly mark them as assumptions and invite the user to confirm or correct them. Until the answer, do not present them as an agreed audience profile; when saving the context, save the status of the assumptions as well. After the answer, update the profile taking into account confirmations and corrections.

| What to find out | What to record |
| --- | --- |
| Who uses it | A group of users or a role and the tasks for which it turns to the interface. |
| How often | The frequency of working with the product and its flows; take the frequency of individual actions into account per G-10. |
| From which devices | Computer, phone, tablet or a combination of devices; which tasks are performed on each. |
| In what context and circumstances | Where and how the person works: at a desk, on a trip, in the field, on the move; significant constraints and transitions between conditions. |
| Which goals are achieved | The main global goals in the product and the local goals of specific flows, screens, forms and components. |

Do not reduce different audiences to one averaged user. A single product may have daily operators at a computer and rare visitors from a phone; take their modes, conditions and goals into account separately. Describe mixed usage by specific flows, not just with the label "desktop and mobile".

Assess the grounds for interface differences between audiences and the compatibility of the functions they need per G-13.

Keep the connection **audience → global goal → flow → local goal of the screen or form**. For example, for a field specialist the global goal is to perform and record the servicing of a facility, the local goal of the report form is to submit the results of a specific visit. When designing a form, keep in mind both its immediate task and how it helps complete the entire flow.

Use the profile when choosing the composition of the screen, function priorities, density, input methods, navigation and sequence of actions. During refinements, re-check decisions against the global and local goals of each affected audience; the audience description must not remain a formality that does not influence the interface.

### Check

- For each affected audience, the frequency, devices, context and circumstances of use are known; decisions take differences into account. Proposed hypotheses about audiences and goals are explicitly marked, the user is invited to confirm or correct them; unconfirmed assumptions are not presented as agreed information.
- The main global goals of the audiences and the local goals of the designed parts are listed and connected; the screen, form and actions help achieve the corresponding goals.

## G-13. Functional differences between audiences and function compatibility

When choosing a common interface, separate screens or modes, rely primarily on differences in the tasks and functional requirements of the audiences, taking into account the usage conditions per G-12. Gender, age, income and other characteristics by themselves are not a sufficient basis for different interfaces. Do not derive needs from labels like "rich", "poor" or "luxury" audience. If a characteristic actually affects interaction, formulate the specific need or constraint that must be taken into account in the decision.

For each function under consideration, assess who needs it and whether its presence prevents the rest of the users from achieving their goals. If a function is needed by a smaller part of the audience, is part of the considered functional requirements and does not hinder the majority, include it in the common functionality. A small audience size by itself is not a reason to abandon a function.

Consider a function to be hindering if it distracts from the main task, complicates choice, adds unnecessary steps or provokes errors. Assess these consequences in the specific flow of the corresponding audience; the mere presence of an additional function does not yet prove a hindrance.

If functions for different audiences begin to conflict, try to move the hindering additional function deeper, to a logically appropriate place, while keeping a clear path to it. Do not hide a function just because it is needed by a minority: the basis for such a move must be a specific conflict with other flows. Placement taking frequency into account and the exception for urgent actions — G-10.

Distinguish the presence of a function in the product from its permanent visibility on a specific screen. The share of the audience and the frequency of use also differ: a function for a small group may be daily in its work. Check the consequences of the move for this group, not only the unloading of the screen for the majority.

### Check

- Interface differences for audiences are justified by tasks, functional requirements and usage conditions, not only by demographic or marketing labels.
- Functions needed by a minority are preserved if they do not hinder the majority. In case of conflict, a less intrusive placement with a clear access path has been found; the frequency of use and the consequences for the affected group are taken into account.

## G-16. Total number of steps in a sequential flow

In wizards, multi-step forms and other sequences of screens, always show the total number of steps and the user's current position. From the first screen and on each subsequent one it must be clear how many steps there are in total and how many remain until completion. For example: "Step 2 of 5". This helps estimate the remaining amount of work and plan the passage through the flow.

A list of stages or a progress bar can complement the counter but do not replace an explicitly stated total number of steps. The numbers of the current step or a "Next" button without the total number are not enough. When moving forward and backward, update the current position; the number of steps must correspond to the actual path of the user to the end, including the final screens on which an action is still required.

### Check

- In a wizard or a sequence of screens, each step explicitly states the current position and the total number of steps. The counter corresponds to the actual path and is correctly updated when moving forward and backward; no additional mandatory actions are hidden beyond the declared last step.

## G-17. Start and completion of the progress bar

Immediately after an operation starts, show that work has begun. Start an estimated progress bar with a small value above 0% so that it does not look empty and does not create the impression of no response. For example, the initial segment can reflect the launch and preparation of the operation; choose the specific percentage for its stages.

Until the actual completion of the entire operation, keep the progress below 100%. At the final stage, the estimated bar can remain at 99% while the system finishes the work. After confirmed success, immediately replace it with a clear message of readiness or the finished result; do not leave a filled bar at 100% instead of the completed state. Do not add an artificial delay at 99% if the result is already ready, and do not show success on error.

Distinguish estimated and precisely measured progress. Do not inflate measured percentages for the sake of a non-zero start and do not present a conditional animation as an exact measurement. While the measured work has not yet progressed or its volume is unknown, show preparation or a progress indicator without percentages. If processing or saving is still needed after data transfer, take it into account in the overall progress or mark it as a separate stage: the end of the transfer does not mean the completion of the entire task.

The rule relates to the course of operations. The remaining-time bar of a toast is determined separately per NT-03 from the [notification rules](notifications.md).

### Check

- The start of an operation is immediately noticeable; the estimated bar begins above 0%, measured values are not substituted. Before completion there are no premature 100% or success messages; a confirmed result immediately replaces the bar, without artificial waiting at 99%.

## G-18. Explicit remainder of an available resource

When the remainder of space, time, credits or another resource helps the user make a decision or perform the current action, show it explicitly. Do not make the user independently subtract the used amount from the total limit. Apply the rule in a useful context per G-04; the presence of a resource by itself does not require a permanent counter on every screen.

For example: "38 GB free", "12 days left in the trial period", "18 credits available this month". The total limit and the already used amount can be shown nearby if they help assess the situation, but they do not replace a clear remainder.

State the unit and, when it affects the meaning, the period or scope of the limit. The remainder must correspond to the actually available resource and be updated when it changes. Format wording with numbers and units per TXT-02 and TXT-08 from the [text and typography rules](typography.md).

### Check

- Where a resource affects the current task, its remainder is stated explicitly and does not require calculation from the usage and the limit. The value is current, the unit and period are clear; on screens without such benefit there is no unnecessary counter.

## G-20. Returning to the initial state

On every page and in every function where the user changes the local state of the interface, provide a clear path back: cancel a selection, clear a filter, reset settings or return to the initial values. Choose the action by context; a separate universal reset button on every screen is not required. Distinguish the empty state, the default values and the last saved data and clearly name what the return leads to.

If a dropdown allows an empty state before selection, preserve the ability to return to it after selection: with an available "Not selected" item or a "Clear" action. A placeholder that has disappeared or is unavailable for re-selection does not provide this. Field requiredness is checked on submit per F-01 and F-02 and must not make the selection irreversible during filling.

Returning the interface state and cancelling an already performed operation are different actions. Do not promise a rollback of saved or external changes if it is not implemented; to cancel operations, apply the [data protection rules](data-protection.md). When unsaved data is lost, follow F-04 from the [form rules](forms.md).

### Check

- The user can return a changeable interface to a clear initial state. In a list with an initially empty selection, clearing it is available; action names distinguish a reset of local state from a real cancellation of a performed operation.
