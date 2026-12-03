# Forms

Read this when working with input, selection and submission of user data, including individual fields and settings. Determine grouping and presentation of information by [core rules](core-theses.md). When choosing button width, bring in [G-05](buttons.md).

Determine the primary, secondary and danger roles and the placement of form buttons by [I-07](buttons.md), and the specific action labels by [I-08](buttons.md).

## F-01. Marking required fields

Explicitly mark the type of field that is less numerous in the form. When the counts are equal, mark the required ones.

- If there are fewer required fields than optional ones, or the same number, put `*` next to the names of the required fields. Do not add markings to the optional fields at the same time.
- If there are fewer optional fields, add `(Optional)` next to their names, as part of the label before the control. Do not add asterisks to the required fields at the same time.
- Determine requiredness by the form's purpose. Do not change it for the sake of a convenient marking ratio. A default value on its own does not make a field optional.
- The marking must be available before filling starts. Do not place it only under the field, in the placeholder, in a hover hint or in a message after submission.
- In the implementation, associate the label with the control. Include `(Optional)` in the field's accessible name. Communicate requiredness programmatically, for example with the native `required` in HTML, regardless of the chosen visual marking. One visible asterisk does not replace an accessible required state.

## F-02. Validation without interrupting filling

Primary validation happens only on an attempt to submit the form — by button or by keyboard. Before that attempt, do not show errors either while typing or on leaving a field. Do not use automatic `:invalid` styles or native pop-up validation, which break this flow.

The exception is checking the type and size of a selected file per F-10: do it immediately after selection or dropping, before file transfer begins.

- On a failed submission, highlight the erroneous control itself with a noticeable border or fill and add an explanation to each field per G-06 from the general rules: what is wrong and what to fix. Associate the explanation with the field programmatically, for example via `aria-describedby`, and mark the error state via `aria-invalid`. Color must not be the only signal. Error text or the `aria-invalid` attribute alone is not enough: the field's own styling must change noticeably. For checkboxes and radio groups, highlight the corresponding control or group. Show the highlight only after an error has been identified; a field not yet checked stays neutral. Check the actual appearance: normal styles, theme or focus state must not hide the highlight.
- At the same time, show a general message in the context of the pressed submit button, preferably directly above it: "Not all fields are filled in correctly. Check the form again and resubmit." Report server, payment or other action failures here as well. The message at the button does not replace explanations at the erroneous fields.
- Preserve the submission context: the general message must be visible next to the button. Do not move the user automatically to the first erroneous field and do not show the main error in an unexpected part of the page. Report the overall result in an accessible way without announcing all errors at once.
- After a failed submission, on focus loss recheck only the field currently marked as erroneous. Do not recheck it on every character. For a composite field or a group of options, consider focus leaving the whole group.
- If the recheck succeeds, simply remove the explanation and the field highlight. Do not add a green mark, a success notification or any other reward for fixing. When there are no visible errors left, remove the general validation message without an additional notification.
- A fixed field no longer counts as erroneous: identify new errors in it on the next submission attempt, except for checking a newly selected file per F-10. Fields that have not yet been marked erroneous are also not checked on blur just because another part of the form has already failed validation.
- On the next submission, recheck all applicable fields and the relationships between them. Do not block submission because of hidden inapplicable fields; when the form structure changes, remove their stale errors while preserving entered values where they may be needed again.

## F-03. Unambiguous submission state

After successful field validation, immediately show that submission has started: a loading indicator next to clear text, for example "Sending…", and a submit button that cannot be pressed again. A single spinner without explanation or a color change alone is not enough.

The general states of all elements that depend on the server response are defined in I-10 from the [interactive element rules](interactions.md).

If you use an operation progress bar, determine its start and its transition to the finished result by [G-17](scenarios.md).

- Protect submission from being launched again by click, by keyboard and by a repeated handler call. Preserve the button's size and position when it enters the loading state.
- Communicate the state to assistive technologies, for example via an accessible status and `aria-busy`; the meaning must survive with animation disabled.
- Do not clear the entered data and do not remove the leave protection at the moment the request starts. Only confirmed success allows the submitted values to be considered saved.
- After an error, preserve the data, show a clear message and restore the ability to retry. For edits made during the request, account separately for the submitted snapshot and the new changes, or temporarily block editing.

Place the submission error message in the context of the pressed button, preferably directly above it, per G-06 from the general rules and F-02.

Plan upfront for the result of submission or saving in a toast or modal window per NT-01 from the [notification rules](notifications.md). Design the general toast system, its categories and its closing by that section. A notification does not replace error messages in the context of the form.

## F-04. Protection from accidental data loss

The general choice of protection from dangerous actions, undoing changes and discussing drafts is the [data protection rules](data-protection.md). Below is the specific rule for leaving a form with unsaved changes.

Data entered by the user must be protected. Warn about leaving only when there are unsaved changes that will be lost. A fully filled but unsubmitted form also requires protection.

- Compare current values with the original or last confirmed saved ones. Account for text, selections, radio buttons and checkboxes; a single flag "the user has ever touched the form" is not enough. Initial values and returning all fields to the saved state are not unsaved changes.
- On closing or reloading the tab and navigating to another page, use the browser's system warning via `beforeunload`, only while there are unsaved changes. After saving, returning to the original values or a confirmed discarding of data, disable the handler.
- For "Cancel" and other interface-controlled transitions, use the application's modal window. Clearly name the consequence, for example "Entered data will not be saved", and offer "Continue filling" and "Leave without saving". The safe action receives initial focus. Closing the modal window and Escape preserve the form and its data.
- If there are no unsaved changes, perform the cancel or transition immediately, without a warning. If there are, first get confirmation and only then leave the form or clear the data. Do not show a second system warning after data has already been confirmed discarded.
- Do not replace the system dialog with a drawn imitation and do not promise your own text in it: the browser determines the dialog's text and accessibility. `beforeunload` is limited, in particular on mobile devices and in embedded isolated views. If the task requires recovery after flows without this event, discuss and agree separately on a saving mechanism per DP-04; one warning does not guarantee complete preservation. Technical reference: [MDN — beforeunload](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event).

## F-05. Accessibility of actions in a long form

If the form does not fit the viewport in height, agree with the user whether to pin its actions to the bottom edge of the visible area. The rule applies to any forms — on a page and in a modal window. Before asking, determine the flow and propose a suitable option; do not re-ask about an already agreed choice for the same flow.

- When editing existing data, propose pinning: the user can change a single field and save the result without scrolling to the end of the form.
- When filling a new form sequentially from top to bottom, the buttons may stay at the end. Pinning is also acceptable if the user chooses it; it is not an automatic exception.
- When pinning, keep the actions in the context of their form: on a page — within it, in a modal window — at the bottom edge of its visible area. The panel must not hide fields, explanations or consent; the last elements must fully scroll into the accessible area.
- Keep the general error message next to the submit button per F-02. Check the accessibility of fields and actions when errors appear, on a narrow screen and when the viewport height changes.
- Agreed pinning is acceptable only within F-06; when space runs out, the switch to general scrolling happens automatically.

## F-06. Pinned panels: separation and height limit

Visually separate the pinned action panel from the scrolling content, for example with a border or a shadow. Choose one main separator per G-01; do not add several at once for a single effect. Mark the boundary of a pinned header in the same way.

Distinguish panel separation from the signal of hidden content continuation per [G-15](layout.md): the continuation hint sits on the side of the scrolling content and depends on its actual presence. Check the background behind the panel's rounded corners per [G-23](layout.md).

If the form does not fit in height, pin its header with the title and the close, if one is provided. The pinning of actions is chosen per F-05. For each pinned panel, a limit of **15% of the visible viewport height** applies; for the header and actions together — **30%**. Count the entire occupied height: content, padding, borders and messages inside the panel.

If at least one limit is exceeded, disable pinning for both the header and the actions: the whole form, including both panels, must scroll in the usual way. Do not leave fields with a thin scrolling strip and do not keep one pinned panel in bypass of this transition.

Recalculate the condition when the visible area's height and width, text scale, line breaks, message composition and other panel sizes change. Where possible, choose compact titles and padding per TXT-04; do not truncate messages and do not degrade control usability for the sake of the limit. When the mode changes, preserve data, focus and action context; still show errors next to submission.

## F-07. Text size in a dropdown

The text of the selected value and of the dropdown options must not be larger than the form title. Preserve this hierarchy with a compact header too: shrinking the title must not make subordinate elements visually more prominent than it.

Check the closed control and the expanded list, including the actual appearance of the browser's native menu. Agree the sizes of the title and controls in the shared palette per TXT-04; do not resolve the conflict by excessively enlarging the title or by degrading option readability.

## F-08. Automatic cursor placement

In mobile interfaces, do not place the cursor automatically in the first or any other form field. The user must first scan the interface and decide which part of the form to fill. Automatic focus brings up the on-screen keyboard, which takes a third of the screen or more and interferes with that choice. The rule applies both to forms on a page and to forms in a modal window; account not only for `autofocus` but also for programmatic focus setting and default component behavior.

Allow only very rare exceptions where the flow is maximally unambiguous and clear, for example entering a payment confirmation code. In all other mobile flows, the user chooses the field for input themselves.

In desktop forms, on opening place the cursor by default in the first field available for input: here automatic focus does not cover the interface with an on-screen keyboard.

## F-09. Unit of measurement to the right of the field

For a simple text field with a quantity input, prefer a separate unit of measurement designation to the right of the field, on the same line. Keep the name of the quantity in the field label; choose the label placement per F-12. For example: the label "Weight", a field for a number and "kg" to its right. Place designations of meters, seconds, hours and other units the same way.

The unit must remain visible with an empty and a filled field; do not hide it in the placeholder and do not include it in the editable value. Keep the designation close to its field per G-01, preserving their connection on a narrow screen. Associate the unit with the field programmatically so that it is understandable when working with a screen reader.

## F-10. Checking a file before upload starts

Show the allowed types and the size limit next to the file selection in advance. Immediately after selection or dropping, check the file against these conditions, before transfer to the server starts. An unsuitable file must not enter the upload, so that the user does not wait for it to stop or for a late error.

On rejection, immediately report next to the field or the specific file what is unsuitable and what to choose instead: state the allowed format or the maximum size. Preserve the rest of the form data and the ability to choose another file. This is the exception provided in F-02 for early file checking; it does not include early validation of other fields.

The filter in the file selection dialog helps selection but does not replace the check, including when dropping. Client-side checking prevents a known-unsuitable transfer; server-side checking of the actual type and size is also preserved.

## F-11. Required labels and hints stay visible

Form fields must by default have permanently visible labels: before input, during it and after filling. The label communicates the field's purpose and does not disappear on focus or when a value appears. A placeholder does not replace a required label. The exceptions below apply to search and toggles that are clear from the current interface; do not extend them to other fields just for compactness.

For a regular search field, by default do not output a separate visible label "Search". The purpose must remain clear from stable styling and context, for example from a permanent magnifier icon and placement next to the set being searched. Check the filled field: after the placeholder disappears, the user still understands that this is search and which data it relates to.

For a toggle with clear option names, do not add a general label that merely restates their meaning. For example, above the options "All entries / Expenses / Income" the label "Entry type" is redundant. If without a general label the options' meaning or scope is ambiguous, keep it.

For search, a visible label is needed when without it a specific ambiguity remains, for example between several search areas. Name the difference — "Search by customers", "Search by payments" — instead of repeating the word "Search" above both fields. The mere presence of several fields does not require a label if their areas are already unambiguously marked by the surrounding interface.

The absence of a visible label does not cancel the field's or group's accessible name for assistive technologies. Set it programmatically, for example with an associated visually hidden label or `aria-label`; do not rely on the placeholder or a single decorative icon. For toggles, preserve the accessible option names and the selected state.

Add hints only when they are useful per G-04. Put the format, requirements and examples needed during filling permanently outside the field, next to it. For example, a password length requirement must remain available after input starts. An optional example query in a search placeholder is acceptable if its disappearance does not deprive the user of needed context; do not duplicate it with an external annotation automatically. Do not make the user clear the field or recall a vanished instruction. Preserve the connection of the needed label and hint with the control visually per G-01 and programmatically for assistive technologies. The general principle of accessibility of needed context is G-19.

## F-12. Placement and alignment of labels by context

For fields that need a visible label per F-11, choose its placement above or to the left by the interface context: the nature of work with the form, its size, the audience's familiarity with element placement and the available width. Account for the usage mode and audience profile per G-11 and G-12; neither option is universal for all forms.

Place the checkbox's own label per F-13; the "above or left" choice does not apply to it.

- Labels above work well for more or less compact forms, and also for forms where the user confidently knows the placement of the needed elements, for example in a familiar professional interface.
- Labels on the left are convenient when the user looks for the needed row by field name: a separate column of names helps scan the form.

If labels are placed on the left, align them to the right edge of the column, toward the fields. Preserve a clear and consistent interval between a label and its control per G-01; short names must not end up far from their fields. Apply the chosen layout consistently within one semantic group.

Check long labels and narrow screens. If there is not enough room for the left column and comfortable fields, you may switch to labels above. In any placement, preserve the visibility of required labels per F-11: the user's familiarity with the form does not replace field names. Do not bring back redundant search and toggle labels for the sake of uniform placement or row filling.

## F-13. Checkbox and adjacent label

Align a checkbox with its label to the left edge of the form content area, including in a modal window. Place the checkbox square itself on the left, the label directly to its right, as a single element per G-01. Do not center this group relative to the modal window and do not place the checkmark on a separate line above the label.

A long label may span several lines: the checkbox stays next to the first line, and subsequent lines start under the label text and align to the left. Text wrapping must not turn into wrapping the whole text block under the checkbox. Preserve this layout on a narrow screen; centering of the title or another neighboring block must not be inherited by the checkbox and its label.

## F-14. Controls that prevent an invalid choice

Choose controls by the nature of the data and known constraints, so that where possible you do not allow an unsuitable value to be selected. For a small fixed set, offer a choice of allowed options instead of free text; in a calendar, make dates outside the permitted period unavailable. Do not let the user first choose a known-forbidden option only to be told about an error afterwards.

Limiting the available choice is not the same as showing errors early: preserve the validation order per F-02 and server-side data checking. Provide the ability to clear the selection per G-20; an empty intermediate state should not be confused with an invalid option. If the allowed values depend on a server response, show loading and unavailability per I-10.

## F-15. Activation of dependent fields

If the applicability of fields or actions depends on a checkbox, toggle or other selection, reflect that dependency in their availability immediately. For example, while the option "Announce time" is off, its schedule and voice setting are unavailable; after it is turned on, they can be used. Element placement must make the connection to the controlling control clear per G-01.

Unavailability must be actual, not just a color change. When toggling, update the dependent elements without the need to submit the form; if a server response is required, account for the wait per I-10. On temporary disabling, preserve entered values for return where possible. Inapplicable fields must not block submission through requiredness or stale errors per F-02.

## F-16. Input styling matched to the data format

Style the field in accordance with the structure of the input data. For a known stable format, use a suitable input type, grouping, separators or a mask if they help enter and check the value. For example, a serial number of fixed groups can be presented as a composite input by these groups, preserving the general label and belonging to a single value.

Formatting must help input, pasting and correction. For a composite field, support pasting the full value and clear movement between parts; do not make the user type or copy each group manually. Do not lose significant characters and leading zeros, and do not interfere with valid intermediate states during editing. Keep format requirements visible per F-11; show errors per F-02.

## F-17. Showing and hiding a password

Every password input field must be accompanied by a button with an eye icon that lets the user show the entered characters and hide them again. By default the password is hidden; toggling changes only its visibility, preserving the entered value and the ability to continue input.

The button must work with mouse, touch and keyboard, without submitting the form. The accessible name and hint per IC-01 from the [icon rules](icons.md) denote the action: "Show password" for a hidden value and "Hide password" for a visible one.

## F-18. Explicit consent before submission

If the form requires agreeing to rules, terms or anything else, place the consent as a checkbox with a clear label above the submit button. The checkbox is initially unchecked: the user must tick it themselves. The label text directly names what they are agreeing to; if there is a separate document with the terms, link to it in the label. Determine the placement of the checkbox and text per F-13.

Do not replace explicit consent with text under or next to the button such as "By clicking 'Continue' you agree to the rules": this is a dark pattern in which submitting the form substitutes for separate consent. Check required consent on submission per F-02; the absence of a tick must produce a clear error at the checkbox, not be counted as consent automatically.

## F-19. Dropdown width and room for clearing the field

Choose the width of the selection field and the expanded list by the widest of all options. Account for the actual width of the inscription in the interface font and add a small margin through the usual inner padding. Leave room in the field for the expand arrow. A list with short options, for example "Day", "Week" and "Month", must stay compact even in a wide form row. When the selection changes, preserve the field width.

In any field with a clear cross, including text and search fields, account upfront for the width of the clear button together with its hit area and the gap to the text. If the cross and the arrow are visible at the same time, leave room for both. Even if the cross appears only after filling, the field width must remain stable and the text must read without being overlapped by the button.

If a long option makes the field take up unreasonably much space or the options are hard to read and compare within the available width, point this out to whoever designs the interface. Show the specific option, explain the difficulty and propose shortening the label while preserving meaning or choosing another selection method. At the screen edge, constrain the expanded list to the available area per [G-22](layout.md).

## Check: forms

- Match requiredness by purpose, actual validation and visual markings. Only the chosen type of fields is marked; when equal — the required ones.
- Check that markings read together with field names before input starts, including through the control's accessible name and state.
- Check the submission cycle: waiting with a visible indicator and blocking of a repeat request, confirmed success, an error with data preservation and the ability to retry.
- Check the form's result in a toast or modal window and perform the applicable checks of the "Notifications and toasts" section.
- Check button roles and placement per I-07, including the spatial separation of danger when the form width changes.
- For a multi-step form, perform the check of the current position and total number of steps per [G-16](scenarios.md).
- Check leaving an untouched form, a modified form, after returning original values and after successful saving. Separately check cancel inside the interface and the system warning when leaving the page. Do not call showing the application's modal window a check of the system warning.
- Check that before submission errors do not appear on input and blur, except for early file checking per F-10; after a failed submission, a regular field's error stays during correction and disappears only after a successful check on blur.
- Check that a correct or already fixed field does not get a new error until the next submission, except for checking a new file per F-10; the overall validation result and request errors appear directly above the buttons and contain the next step.
- Check that an erroneous field's border or fill changes noticeably, and that after a successful recheck both the highlight and the explanation disappear. Inspect the normal state and focus: CSS and the theme must not hide the error.
- For a long form, action pinning is agreed taking the flow into account; the panel and its messages do not overlap content, all fields are available for viewing and editing.
- Pinned panels are visually separated. Continuation signals match G-15, the background behind the rounded corners — G-23; states before pinning, during it and at the container boundary are checked. Each panel occupies no more than 15% of the viewport, together — no more than 30%; when exceeded, the whole form scrolls without pinned panels, including after errors appear.
- The selected value and the dropdown options are no larger than the form title; the actual appearance is checked, not only the specified CSS values.
- Per F-19, expand the list, choose the widest option and change it to a short one. Check the readability of both options and the stability of the field width. In a field with clearing, enter or choose a value and clear it. When the cross appears, the text, the clear button and the arrow visible next to it fit without overlaps and without changing the field width.
- On a mobile device the cursor does not land in a field and the on-screen keyboard does not appear automatically; every rare exception is justified by the flow's unambiguity per F-08. On desktop, when the form opens, the cursor by default sits in the first field available for input.
- In simple quantity input fields, units of measurement are by default placed to the right of the field per F-09; the designation is visible before and after input, and it is connected to its field visually and for a screen reader.
- File type and size limits are visible before selection; an unsuitable file is rejected before transfer both when selecting and when dropping. The reason and the way to fix it are clear, the rest of the data is preserved; server-side checking is not removed.
- Required field labels and external hints per F-11 are visible in the empty, focused and filled states, including on a narrow screen. Purpose and requirements do not have to be reconstructed from a vanished placeholder; search and toggle exceptions are not extended to other fields.
- A clear search field has no separate "Search" label, a clear toggle has no label restating the options. If a visible label is kept, it removes a specific ambiguity. Without it, the purpose and scope are clear after entering a query, changing the selection and on a narrow screen; accessible names and the selected state are preserved programmatically. An optional placeholder example is not duplicated by an external annotation without need.
- For required visible labels, placement is chosen by context per F-12: compactness, familiarity with the form and searching for rows by names are taken into account. Left labels are aligned right toward the fields; long names and a narrow screen do not break readability and the connection to controls. Labels excluded per F-11 are not brought back for uniform styling.
- The checkbox and label form a single group on the left in the form area: the square to the left of the first line, the text to the right. With a long label and on a narrow screen, lines continue under the text, not under the checkbox; the group is not centered in the modal window.
- Controls account for allowed options and ranges: forbidden options are not offered for selection, the field can be cleared per G-20. Constraints do not cause premature errors; server-side checking is preserved.
- Dependent fields and actions immediately change actual availability following the controlling selection. Inapplicable fields do not hinder submission, temporary disabling does not lose entered values without need.
- The field format matches the data; input, pasting the full value, correction and movement between parts of a composite field are checked. Significant characters and leading zeros are preserved.
- Every password field has a button with an eye: the password is initially hidden, showing and hiding again work with mouse, touch and keyboard, preserve the value and do not submit the form. The accessible name and hint match the action.
- Consents are styled as initially unchecked checkboxes above the submit button; the labels explain the subject of consent and give access to the terms. Submitting the form does not substitute for consent, and the absence of a required tick is handled per F-02.
