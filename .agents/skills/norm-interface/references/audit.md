# Auditing an existing interface

Apply when asked to evaluate an existing solution. Take the goal, the task boundaries, the available materials and the expected result from the shared entry. First establish which question the audit must answer. Then choose the rules of the shared base, carry out the available checks and connect the conclusion to what you were able to observe.

## AUD-01. Boundaries and materials for the check

From the request, the materials and the previous answers, establish who performs the task, where they start and what result they must get. Identify the affected screens, components, devices and states. Take into account the audience and the mode of use per [G-11](scenarios.md) and [G-12](scenarios.md).

- **There is a complaint.** Reconstruct the case described. If the point of difficulty is unclear, ask, for example, "At which step does the download break, and what does the buyer see at that moment?" The complaint determines what to investigate. Establish its cause from the materials of the check.
- **A specific requirement must be verified.** Find the expected result in the task statement or in the decisions already made. If several variants fit, clarify, for example, "Should the buyer see all paid releases or only the latest one?" The answer will determine which versions must be available to this buyer.
- **A general review is requested.** Identify the main paths based on the purpose of the product and the available materials. If the choice of priority substantially changes the scope, ask, for example, "For the launch decision, is it more important to check the first purchase or the receipt of an update by those who have already bought?" Start with the chosen path and state the remaining coverage.

If a specific conclusion needs additional material, name it and the check it will make possible. For example, a screenshot of the list already allows you to assess the connection between the button and the release, while a recording from the click to the result will show the further path. Continue with the part of the audit you can do.

Record what is available for checking and what was actually checked:

| Material | What it allows you to check | Limit of the conclusion |
| --- | --- | --- |
| Screenshot or static mockup | The visible texts, structure, grouping, styling and the specific state shown | Does not confirm interactions, other states or responsiveness at widths not shown. |
| Recording of a walkthrough | The visible sequence of actions, transitions and results | The conclusion applies to the walkthrough shown. A different state, device or explanation of the cause may require a separate check. |
| Working interface or interactive prototype | The available transitions, reactions to actions and states on the devices and widths that were checked | The conclusion applies to the flows actually walked through; the behaviour of a prototype does not prove the behaviour of the product. |
| Source code | The implemented logic, conditions and programmatic connections | Reading the code by itself does not confirm the appearance and the actual behaviour of the interface. |
| Analytics, research and a description of the flow | Context, the frequency of actions and information about users' difficulties | The conclusion is limited to the audiences, flows and conditions covered; do not transfer it automatically to the whole product. |

The absence of a state in the provided materials does not mean that it is absent from the product. Mark unchecked states as coverage limitations. When checking a working product, use test data and safe flows; an audit request by itself does not authorise deleting real data, sending messages or making purchases.

## AUD-02. Applicability of rules and project context

Analyse the available part of the chosen flow. For each material step, determine the action, the state and the elements that a person must perceive together. Include the required element or state even if its presence remains to be checked. Using the [skill map](../SKILL.md), choose the rules for these checks. For each one, connect the identifier with the place, the conditions and the observable criterion per [the order of work](workflow.md). Take the exceptions into account. If a material check cannot be performed with the available materials, mark it as "not checked".

For example, when checking hidden table columns and the scope of the total, apply G-15 and T-06 to the continuation cue, and T-07 to which set was counted and where its count is shown. Visible sort icons are part of this check only if they affect the answer, for example if a sort arrow could be taken for a continuation indicator. In that case, bring in the rule that explains exactly this ambiguity.

For example, in a list of releases the "Download" button has two separate checks. For the "version + button" group, check per G-01 which release the action visually belongs to. For the button itself, per [I-08](buttons.md), compare the label with the result of the click. A screenshot is suitable for the first check. If only it is available, the actual result of the click remains unchecked.

Study the existing design system, the decisions about its precedence and the agreed exceptions per [G-07](design-foundation.md). A departure from the skill's recommendation does not by itself prove a problem. Describe the observed discrepancy and its consequence for the specific flow; if the consequence is assumed, keep that status in the conclusion.

In a diagnostic report, record an unresolved conflict with the design system as a question of choice, with the options and their consequences. Approval of a change per G-07 is needed when moving to the implementation of a disputed decision; preparing the report does not require choosing the design foundation, the name or the way of deleting data again. Take decisions already made into account without asking again.

A problem outside the accumulated base may be noted with an explicit justification, but do not present it as a violation of a non-existent rule. Audit recommendations do not automatically become agreed expertise of the skill. Compliance with the skill also does not prove that the interface is usable for real users and does not replace testing hypotheses with them.

## AUD-03. Evidence and the format of a finding

Formulate each finding so that it can be found, checked and used for revision:

- **Place and conditions:** the screen, component, state, device or width, if they affect the problem. Give an available link, a screenshot fragment or the exact name of the element; for behaviour, the reproduction steps.
- **Observed fact:** what exactly is visible, found in the code or happened during the check. State the method of checking and separate observation from interpretation.
- **Consequence:** which action is made difficult, which error is possible or which information becomes unclear to the relevant audience. Do not present an assumed impact as a measured research result.
- **Basis:** the identifier and link to the applicable skill rule; the exception or design-system decision taken into account, if it affects the assessment. For a finding outside the base, state the other basis explicitly.
- **Recommendation:** a specific change proportionate to the problem, and the expected result. It must be clear what to check after the fix; do not expand a local finding into a full redesign without reason.
- **Priority and status:** per AUD-04; for a hypothesis, also the way to confirm or refute it.

Do not settle for verdicts such as "inconvenient", "outdated" or "hierarchy broken" without stating the place, the fact and the consequence. Merge repetitions of one problem in a shared component: give examples and state the established scope. Do not treat each instance as an independent problem and do not extend the conclusion to unchecked instances.

**Example of a finding based on a walkthrough recording.** In the row of the selected release, the "Download" button opens the version card. In the recording, the buyer returns to the list, clicks again and only then finds the download inside the card. The mismatch between the label and the action per [I-08](buttons.md) is confirmed. Priority is medium for this walkthrough — the file was obtained after navigating again. If the intermediate step is intended by the flow, propose the label "Open release". On re-checking, compare the new label with the screen that actually opens. One recording shows this buyer's difficulty. A conclusion about frequency requires additional data.

## AUD-04. Priority and confidence

Determine priority by the impact on the user's task, not by the number of rules violated. Take into account the severity of the consequence, the frequency of occurrence, the scope and the availability of a workaround; do not replace an unknown frequency or scope with assumptions.

| Priority | Basis |
| --- | --- |
| High | The problem blocks a key flow, leads to data loss or a substantial error; there is no acceptable workaround, or it does not resolve the consequence. |
| Medium | The task can be completed, but the problem causes noticeable difficulty, extra actions or correctable errors. |
| Low | A local flaw with little impact on completing the task, including visual inconsistency without a substantial obstacle. |

A visual problem may have high priority if it prevents completing the task. If there is not enough data to assess, state a preliminary priority and what it depends on.

Separately from priority, state confidence:

- **Confirmed:** the fact was directly observed or established from an available source. Name the source and the limits of the confirmation; confirming a discrepancy does not mean that its impact on users has been measured.
- **Hypothesis:** there is reason to suspect a problem, but there is not enough context or checking for a conclusion. State what is missing and how to find it out.
- **Not checked:** there is no data or access for assessment. This is a coverage status of the audit, not a discovered problem; do not count it among violations.

Do not conflate severity and confidence: a hypothesis may concern a substantial risk, while a confirmed finding may concern a minor flaw.

## AUD-05. Report and next steps

Match the length of the report to the task. It must contain:

1. **Boundaries and a brief conclusion.** First answer the original question within what was actually checked. For a general review, highlight the most substantial obstacles. State the flows, materials, devices and states on which the conclusion is based.
2. **Findings by priority:** confirmed problems with evidence and recommendations per AUD-03. If there are none, say so within the checks performed; do not invent findings to fill the report.
3. **Hypotheses and questions of choice:** suspected problems, the checks needed and unresolved conflicts with the design system. Do not mix them with confirmed violations.
4. **Unchecked areas:** unavailable flows, states and devices that limit the conclusion. Do not declare the whole interface checked on the basis of a few screens.

In a diagnostic audit, give recommendations without changing the interface. If the user has also requested fixes, pass the findings within the boundaries of the request to the [revision branch](revision.md) together with the original observations and the re-check criteria. After the fixes, check the affected flows by the available means and report which problems were resolved and what remains unchecked. Having a fix in the code does not by itself mean that the visual or behavioural problem is resolved.
