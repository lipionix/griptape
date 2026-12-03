# Designing a new interface or flow

Take the task statement from the [common entry](../SKILL.md). For a new product, find out how the person solves the task today. For a new feature in a working product, study the neighboring flows, the existing data, roles and components it will have to interact with. The depth of work is determined by the user's request.

## 1. Establish who acts and what they consider success

From the project materials, determine the person's role, their goal, device and working conditions. Link the global goal to the result of the specific flow according to [G-12](scenarios.md) and take the regularity of use into account according to [G-11](scenarios.md). If the answer is already known, use it. Clarify what the decision depends on. For example, "Is it enough for the buyer to get the current release or do they need to be able to return to the version they started the project with?" In the second case, a separate task of finding the previous version appears.

## 2. Reconstruct the path from start to result

Determine what starts the flow, where the person comes from, what data they already have, what they do and what the system responds with. Note which steps already exist in the product and which are yet to be designed. If the entry point changes the path, ask, for example, "Does the person check for updates in the account themselves or come from a link in an email?" If both paths are needed, describe where they converge and what context must be preserved by that point.

## 3. Clarify the product rules, data and rights

From the active conditions and materials, find out who can perform each action, where the needed data comes from and what confirms the transition to the next state. If the work is handed over to another participant, establish who receives the result and what they can do with it. A question to the owner is needed where different answers change the right, the action or the result. For example, "Which releases are available to a person who bought the product after the first version was released?" Until the answer, you can work through the steps common to all access variants.

## 4. Analyze the states that change the path

Walk through the main flow on a concrete example. Find the places where the result depends on data, an external system or another person's action. For a significant deviation, establish what the user sees and how they will be able to continue. For example, if the order is paid but the file is still being prepared, find out how the account learns it is ready. If the way to continue is unknown, ask "Will the file appear here automatically or does the buyer need to come back later?" Show the available way to continue taking the answer into account.

## 5. Determine the scope and check the requirements

Separate what is necessary to complete the path in this version from possible additions. If a choice affects the scope and has not yet been made, clarify, for example, "For the first release, is downloading from the account enough, or is a notification about a new version also needed for launch?"

Record for each significant flow of a participant the initial state, the action and the observable result. For example, if the right to previous releases is confirmed, the requirement can be checked like this: a buyer with such a right selects a previous release and receives the file of exactly that version. When asked to collect requirements, hand over this statement, the verification criteria and the open questions. Move on to design decisions for a specific part when the necessary information and approvals for it have been obtained according to the [order of work](workflow.md).

## When to turn to the shared base of rules

- **When collecting requirements**, open the applicable section as soon as the rule helps establish a significant condition. For example, before choosing a solution for an existing account, study its design foundation according to G-07. In a conflict, follow the priority agreed for the project and the order of questions according to G-07.
- **When designing**, first determine the semantic groups, their nesting and the scope of each element. Using the [map of the skill's sections](../SKILL.md), choose rules both for the element and for its relation to its neighbors. For example, G-01 helps link the version and the date to the action in one row. After choosing the result of the action, select its type according to [I-01](interactions.md) and, for a button with text, its label according to [I-08](buttons.md). When a new state appears, return to the map before choosing its behavior.
- **When checking**, walk the flow through the functional requirements and check the applicable rules taking conditions and agreed exceptions into account. For a mockup, assess whether it is clear which version the action relates to. In a working implementation, also check which file the buyer receives. Fix the violations found within the scope of the task and report what has been confirmed for the requested result and what remains to be checked.
