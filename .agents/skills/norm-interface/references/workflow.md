# Order of work and checks

Read on every application of the skill after the [common entry](../SKILL.md). Use the task statement from the dialogue. This file defines work with source information, approvals and verification of execution. Bring in the [core rules](core-theses.md) and the appropriate topic sections before dependent decisions.

## Boundaries of the mode

- **Design:** gather functional requirements following the [design order](design.md). Establish all applicable source information and approvals from the tables below.
- **Revision:** follow the [order for changing an existing solution](revision.md). Use the information and decisions of the current project. Clarify only what is missing or has changed and affects the edit. The size of the task by itself does not waive an applicable requirement.
- **Diagnostic audit:** follow [AUD-01–AUD-05](audit.md). Do not demand a choice of name, library or deletion merely to check an existing interface. Clarify the information that affects the conclusion; continue the independent part of the audit and report the unknown as a limitation or a hypothesis. A list of requirements and evidence is needed in an audit too, but it does not authorize fixes without a request.
- **Audit with revision:** use both modes; changes already authorized do not require repeated authorization. Resolve unresolved choice questions before dependent changes.

## Source information and mandatory questions

First study the request, previous answers and available project materials. For each component of an applicable item, record the value, the status and the basis. A question is needed when an answer is absent, not for the sake of an established number of questions.

| Status | Basis |
| --- | --- |
| Known from context | A specific answer from the user or available project material. An approval requires an explicit choice or an already active project decision recognized as compliant by the rule. A variant created by the agent itself does not confirm an approval. |
| Answer required | The information is absent, contradicts itself, or exists only as the agent's hypothesis without the user's explicit permission to rely on it. State which decision depends on the answer. |
| Not applicable | The condition of the rule is absent within the boundaries of the task; state the reason. An absent answer is not a reason for non-applicability. |

| What to establish | When an answer is needed and until which decision | Basis |
| --- | --- | --- |
| Task boundaries and result: which flows, screens or components are created, changed or checked | Before choosing the scope of work, if the request and materials do not define it unambiguously. Do not expand the scope on your own. | [Common entry](../SKILL.md), G-12 |
| During design — the user's path, access and data rules, significant states, version scope and success criterion | Clarify the gap before the decision that depends on it. If the flow is clear, carry the information over from the common entry without asking again. | [Design order](design.md) |
| During revision — the required change and the behavior that must be preserved | If the target result, the permissible change of previous behavior or the scope of an edit to a shared component remains ambiguous, clarify the disputed part before choosing a decision. | [Revision order](revision.md) |
| During audit — the question being checked, the expected behavior and the available evidence | Clarify when the answer changes the scope or the assessment of what is observed. If material is missing for part of the conclusion, name the needed check and continue with the available part. | [AUD-01–AUD-02](audit.md) |
| For each affected audience: roles, global goals, flows and local goals, devices, working conditions and significant constraints | Before design decisions that depend on this information. Clarify every unknown aspect; information about a phone does not answer the question about working conditions. If the user does not yet know the answer, propose hypotheses to confirm or correct. | [G-12](scenarios.md) |
| Regular or one-off/rare work of each audience in the relevant flows | Before choosing density, structure and behavior. Use the direct question from G-11 if the answer has not been given yet; do not infer regularity from the product name alone. | [G-11](scenarios.md) |
| Existing design foundation: design system, components, styles, mockups and screens | Before designing, study the materials. If they are insufficient, ask whether a ready foundation exists; the absence of a provided file does not mean the absence of a foundation. | [G-07](design-foundation.md) |
| Whether the project stores user data | At the start of a new project; during revision, take into account the established state of the project. The choice of deletion method is required when implementing deletion according to the next table, not for any edit to a project with data. | [DP-06](data-protection.md) |

## Approvals before a dependent decision

Check these conditions at the start and when the task changes. Ask applicable questions before the stated action; ask a question that depends on a previous answer after it. If a topic rule requires only a proposal, do not turn it into a mandatory inclusion of a feature.

| Condition | What to obtain or propose | Until which action; source |
| --- | --- | --- |
| A project from scratch without a ready design foundation | Propose your own implementation and a ready UI framework, recommend an option and obtain a choice. | Before implementing dependent decisions. [G-07](design-foundation.md) |
| Your own implementation is chosen without a design system and UI framework | Immediately propose design system documentation and a components page; obtain a decision on including them. | Before creating these additional deliverables; discussing them does not block independent work. [G-07](design-foundation.md) |
| A new unresolved conflict between a rule and the design foundation | If the mode has not been chosen, or the clarification mode has been chosen, first ask about resolving this conflict. Only if the mode has not yet been chosen, after the answer, as a separate next question, propose a mode for future conflicts. One answer does not replace the other. | Before changing the disputed decision; independent work is allowed. With an agreed priority of the design foundation, follow it without repeated questions, within this project and foundation; the remaining rules still apply. [G-07](design-foundation.md) |
| Interface development is starting, or the name or logo is changing; the decision is not yet established | Obtain the exact name and the variant of the logo placeholder content. An instruction to propose names requires a subsequent choice; do not substitute a temporary brand on your own. | Before implementing dependent elements; independent preparation is allowed. [BR-01](branding.md) |
| Icons are needed; the set or the refusal has not yet been agreed | Propose ready sets according to IC-02, obtain a choice taking the license into account. For the chosen set, check the license at the primary source; do not substitute another license for CC0 without approval. | Before creating dependent icons; take into account the fixed set and G-07. [IC-02–IC-03](icons.md) |
| A screenshot of the interface is needed for a presentation material | Obtain confirmation of taking the screenshot yourself and embedding it, stating the interface and the place of use. Use material provided for this purpose within the agreed limits. | Before taking and embedding. Generating images requires an explicit request for it; the absence of a screenshot does not replace it. [G-09](design-foundation.md) |
| An action with loss of information is planned; the value and consequences are unknown | Clarify the criticality of the loss and the consequences for the user's goals. | Before implementing the dangerous action and choosing a safeguard. This is a question for the project author; the user's confirmation of the operation in a finished interface is a separate requirement, DP-02. [DP-01–DP-04](data-protection.md) |
| Deletion of stored user data is being implemented | Explain soft and hard deletion, obtain a choice and agree on the consequences for related records; resolve contradictions with a promised restore. | Before implementing deletion. Do not add storage or deletion for the sake of a question; do not ask again about a previously chosen variant without changed conditions. [DP-06](data-protection.md) |
| Large content is being created, or recovery after interruption is required | Discuss the need for drafts and recovery. Separately agree on the set of features and the method of saving; do not include a trash bin, autosave and version history automatically. | Before including the relevant features. Undo/Redo in an editor remains a requirement of DP-04 and does not mean consent to these additional features. [DP-04](data-protection.md), [F-04](forms.md) |
| An object needs to be removed from current work while preserving context for related data or past events | Propose archiving; if agreed, define the availability of the object and how it is accounted for in related data. If there is no such need, do not propose an archive. | Before including the archive. An archive does not replace soft deletion and does not mean a change history. [DP-05](data-protection.md) |
| A form does not fit vertically in the viewport | Propose placement of the actions taking the flow into account and obtain a choice of pinning them or placing them at the end. Sequential filling of a new form does not waive the question. | Before implementing the chosen placement. Take into account the previous answer and the automatic switch to shared scrolling when the height is limited according to F-06. [F-05–F-06](forms.md) |
| A page or list spans dozens of screens | Propose a "Back to top" button, taking into account an already agreed decision. | When such a length is identified; a proposal does not mean automatic inclusion. If the feature is included, follow its behavior and the absence of duplication. [N-02](navigation.md) |

## Moving on to design and implementation

Briefly show what has been established and which answers are still needed, within the scope of the current task. Ask direct questions about what is missing, explaining which decision the answer affects. Independent questions may be combined; preserve the sequence of the two questions in the G-07 conflict. Do not ask about the whole table again because of one gap.

**The dependent part may begin only when all mandatory information and approvals relating to it have been established.** If an "answer required" status remains, wait for the answer before that part. Sending the question, the passage of time and the absence of objections do not change the status. Do not implement a dependent decision as "temporary" or "demonstration" in order to bypass approval. If there is no independent work, stop at the questions.

Until the answer, reading, inventorying materials and preparation that does not fix an unknown choice are available. Continue designing and implementing the independent part if the same start conditions are met for it. For example, an unknown logo does not prevent studying the styles; an unknown audience does not allow silently choosing the density and composition of the screen. With full context, additional confirmation of starting work is not required.

Explicit instructions from the user take priority over the skill's recommendations. If the user has directly instructed you to make a specific decision yourself or has allowed work on hypotheses, record this instruction and its boundaries as an exception: the basis for continuing is that permission, and the hypothesis retains its status. Do not call hypotheses facts and do not extend the permission to other questions. An ordinary request "make an interface" does not by itself waive the provided approvals. Preserve the exceptions and the chosen design foundation mode for the relevant project according to G-07.

## Task requirements list

Keep one brief working record in the available notes of the task or project: boundaries, source information with sources, open questions and exceptions, sections read and requirements. Use the existing place for notes; for a short task, a record in the dialogue is enough. Do not create a separate report for every small edit. Before continuing after an interruption, compare the record with the current request and materials; changed conditions may reopen a question.

After reading the sections, go through their rules and checks. For each applicable rule, record:

- **Basis:** the identifier and a link to the topic section.
- **Scope and condition:** the specific component, flow, audience, device or state to which the requirement relates.
- **Required result:** what must be implemented or agreed in this task.
- **Exception:** provided by the rule or agreed with the user; state the basis and boundaries. The absence of an exception does not require a separate record.
- **Check:** the method and the observable criterion of fulfillment, then the status and the actual evidence.

The list must cover all applicable rules of the sections read, not just the ones you remember. Non-applicable rules may be combined with a common specific reason. Carry over conditions and exceptions by meaning without making them stricter: do not turn a recommendation into a prohibition, or a contextual rule into a universal one. A shortened working record does not replace the original text of the rule.

When adding a component or state, choose material from the map taking the task boundaries into account, then supplement the questions and requirements. When reading an individual rule, include its applicable checks in the working record. For example, designing an icon with a tooltip brings in IC and TT, a password field — F-17 together with the icon rules, and a deletion confirmation — DP and M. Finish reading the chosen text if the conclusion is cut off.

## Verifying the result and evidence

Verify the implementation against the working list and the checks of the topic sections. One rule may require several methods of checking; do not extend a partial result to the whole rule.

| Status | When it is permissible |
| --- | --- |
| Done | The needed checks were actually performed; state the place, the checked flow or state and the observable result. For an approval — an answer or an active project decision. |
| Violated | There is an observable non-compliance with an applicable requirement that is not covered by an exception. State the place and the fact; in revision mode, fix it within the scope of the task. |
| Not checked | There are insufficient materials, access or an actually performed check. State what is missing; this is neither a success nor a proven violation. |
| Not applicable | The condition of the rule is absent within the boundaries of the check, or the requirement is excluded by an active agreed decision. State the reason and the basis; do not use the status to hide a gap. |

Distinguish checking the code, visual inspection and checking interactions. The presence of a handler in the code does not prove a working interaction, and a CSS property does not prove a visual result. For example:

| Rule | What is sufficient evidence for the corresponding check |
| --- | --- |
| BR-01: approval of the name | A specific answer or material with an active decision that matches the text used; a name invented by the agent does not confirm approval. |
| BR-03: favicon | The inclusion and loading of the needed file have been checked; the display of the icon in the tab is confirmed by a separate visual inspection. |
| M-01: closing with Escape | In an open window the key was actually pressed and the closing was recorded in the checked flow; the other methods of closing are checked separately. |
| G-01: semantic grouping | The needed wide and narrow states have been inspected and the unambiguous belonging of labels and actions has been established. The presence of a container in the code is not a visual check. |

The examples do not replace the full set of requirements of these rules. If part of the checks has not been performed, split the record by aspect or leave the general status "not checked" with a listing of what was done; do not hide a confirmed violation behind incomplete coverage. When fixing, re-check the affected places, including the states of a shared component that the edit affected.

Before delivery, every requirement must have a status with a basis. In the result, briefly report the checks actually performed, the remaining violations, significant exceptions and unchecked areas. Do not declare the whole interface compliant with the skill when coverage is incomplete. If a check is unavailable, you may hand over the result with an explicitly stated limitation; do not invent evidence and do not substitute the result with a promise to check later. For an audit, preserve the priorities, the distinction between facts and hypotheses, and the report format of AUD-03–AUD-05.
