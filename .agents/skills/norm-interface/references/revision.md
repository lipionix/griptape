# Revising an existing interface

Choose this branch when you need to change an existing flow, screen, component or its implementation. Take the task boundaries, constraints and expected result from the common entry. For a "propose an improvement" request, prepare a proposal; for an implementation request, make the edit. After an [audit](audit.md), use the observations relevant to the task and the agreed scope of fixes.

## 1. Reconstruct the original behavior

Analyze one concrete case. Who comes from where, what do they see, what do they do, what result do they get now? Use the user's description, the active interface, the mockup, the code or existing checks — depending on what needs to be established. Note the source. A screenshot helps assess the placement of elements, while the result of a click can be established from a recording of the interaction or by walking the flow.

If the difficulty is already clear, move on to the change. If the description allows different causes, ask about the moment of difficulty. For example, "On the purchase page, does the person fail to find the link, or do they find it but get a different file after clicking?" In the first case, investigate the visibility and placement of the link; in the second, the correspondence between the selected version and the file served. If the original flow is unavailable, state which part of it is known from the user's words.

## 2. Determine the required change

Compare the current and the desired result on the same example. For a specific edit, the instruction itself is often enough. For a "make it more convenient" request, find out which action should become simpler and by which observable sign the user will recognize the improvement. For example, "Is it important to find the current release right when entering the account, or to distinguish versions once inside the list?"

In refactoring, the implementation changes while the user goes through the previous path with the previous result. If the word "redo" allows both meanings, ask whether the behavior for the person needs to change or whether reworking the structure of the component is enough.

## 3. Establish what to preserve and where the edit will show up

Trace the connections of the element being changed within the scope of the task. For a link to a file, this may be the correspondence between the version label, the selected row, the access right and the file itself. For a shared component, find its instances and find out which of them will inherit the change. Take known commitments from the requirements, accepted decisions and existing checks. The result observed today may be either the expected behavior or the very cause of the request.

Ask when this difference changes the decision. For example, "The same row is used in the purchase history. Is the new action needed there too or only in the list of releases?" The answer determines whether to change the shared behavior or a separate variant of the component. If the boundary is already set by the request, use it. If the edit is incompatible with previously agreed behavior, state the specific consequence and find out whether it is acceptable.

## 4. Bring in the shared base of rules

As soon as the subject of the decision is known, open the applicable sections using the [skill map](../SKILL.md). When choosing a solution, take the [core rules](core-theses.md) into account, including G-07 if the adopted design foundation is affected. If a rule reveals a significant question, resolve it before the dependent edit according to the [order of approvals](workflow.md).

For an edit to a single label, use the route in the map of topic sections. If the result of the click is already known from the request, immediately select the wording according to [I-08](buttons.md). If the button is also being moved, check according to G-01 which row or group it now visually relates to. When a new state is discovered, return to the map before choosing its behavior.

## 5. Reconcile the change and the preserved behavior

For a proposal, describe the expected result and the way to check it after implementation. For a completed edit, repeat the original flow under comparable conditions. Check separately whether the needed change has been achieved and whether the behavior established in step 3 has been preserved. In refactoring, compare the result before and after on the affected variants of the component.

For example, after moving the "Download" action, visually check which release it relates to. Then select different releases and check which file is actually served for each. The first check confirms the clarity of the relation, the second — that the action works. Record the results and the boundaries of the check according to the [general order](workflow.md).
