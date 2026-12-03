# Notifications and toasts

Read this when working with submission or data-saving forms, notifications about the result of actions, and the toast system. Apply it together with the [core rules](core-theses.md) and the [interaction rules](interactions.md). For forms, pull in the [form rules](forms.md); for a modal result, the [modal rules](modals.md); if icons are used, including the close cross, the [icon rules](icons.md).

For a web interface you can additionally mark unviewed events on the favicon per BR-03 from the [naming, logo and favicon rules](branding.md). This helps the event be noticed in the tab and does not replace a notification inside the interface.

## NT-01. Result of working with a form

When designing a form, immediately provide for showing the result of submitting or saving data in a toast or a modal window. Show the actual result: the start of a request is not success. The waiting state and the preservation of entered data are defined by F-03 and F-04.

In most projects with data submission forms, lay down a shared toast system. Show a brief result after which work can continue as a toast; choose a modal window when the result requires focused attention, familiarization with substantial details, or a next decision. Do not duplicate one result simultaneously as a toast and a modal window without independent benefit per G-04. For notifications, reuse the shared component and its variants per G-08 and I-02.

Handle validation errors per F-02. A toast or modal result does not replace highlighting erroneous fields, explanations for them, and the message by the submit button. On a submission failure, keep the message in the context of the button; closing the notification must not deprive the user of the explanation and the way to continue. Wording of problems and next actions — G-06.

## NT-02. Meaningful categories

Immediately split toasts into visually distinguishable categories. The base set:

| Category | Purpose |
| --- | --- |
| Information | Report a fact or a state change without judging it as success or error. |
| Warning | Draw attention to a substantial condition, limitation or consequence. |
| Error | Report a failed action and explain what to do next. |
| Success | Confirm the actual successful completion of an action. |

The list is open: add a category if it has a separate meaning for a specific product. Do not create new categories just for variety of presentation. Category and closing mode are different properties: do not consider a message automatically temporary or permanent based only on its color.

Fix the visual attributes of categories, closing variants and states in the design system and the component catalog. The text must explain the meaning of the message; a single color is not enough. Use a consistent palette and the existing icon style if they are needed. The notification must be accessible to assistive technologies; the appearance of a toast does not by itself move focus into it.

## NT-03. Auto-close and time bar

For each flow, define the mode: automatic closing after a set time or staying on screen until manual closing. Choose the duration taking into account the amount of text and the necessary actions, without a universal number of seconds for all projects.

For every toast with auto-close, show a decreasing bar of remaining time at the top. At the start it is full; the left edge stays in place, the right edge moves left as time expires. The bar draws attention to the notification and lets one estimate when it will disappear.

Tie the fill to the actual remaining time: this is not a decorative animation and not the progress of data submission. When the time is exhausted, the toast closes. A change to the timer must be reflected consistently on the bar. Do not show such a bar on a toast without auto-close. Respect the reduced motion setting per I-05 while keeping the closing time understandable.

## NT-04. Manual closing of every toast

Accompany any toast in any flow with a visible manual close button — regardless of category, presence of actions and auto-close. The button is available immediately, works from the keyboard and has a clear name, for example "Close notification". If it is denoted by an icon, apply IC-01, including the hint on hover and focus.

Manual closing removes the notification and stops its timer. By itself it does not cancel an operation in progress, does not roll back a result and does not mean confirmation of reading or consent. If another action is needed, provide a separate explicitly named control.

## NT-05. Link to the object in the toast body

In toasts about successful and unsuccessful operations with objects, always place a link to the corresponding object directly in the body of the message. Prefer making the link the clear name of the object: for example, in the message "Project "Catalog" saved", the project name leads to its card. The text must make clear which object the result refers to; do not replace such a link with the non-obvious clickability of the whole toast.

Check the destination of the link taking into account the state of the object after the operation. It must open the specific object or its accessible representation. If the object has not yet been created or has been irreversibly deleted, do not substitute the address of a non-existent card: state the accessible related context, if there is one, and clearly explain the state of the object. Do not create a mismatched trash or history just for the sake of a link. Determine the presentation and behavior of the link by the [interactive element rules](interactions.md).

## NT-06. Undoing an action in the toast body

When it is useful in context to give the ability to undo a completed action, place the corresponding button directly in the toast body next to the result. Name the specific action per [I-08](buttons.md): for example, "Undo move" or "Restore object". Determine the need for undo by the flow and consequences; do not add it automatically to all notifications. Closing the toast per NT-04 remains a separate action.

Undo must actually return the promised state. Coordinate the possibility of restoration and its limitations with DP-01–DP-03 from the [data protection rules](data-protection.md); do not show an action that the system does not support. Choose the closing mode per NT-03 taking into account the time to read and perform the undo. If the possibility is time-limited, say so and align the availability of the button with the actual deadline. After an undo attempt, show its real result, including an error and the next step per G-06.

## Check: notifications

- For form submission and saving, a toast or modal result is provided; success corresponds to an actually completed action.
- Notifications do not replace errors by the fields and the submit button; after closing the failure message, the data and the path to correction are available.
- Categories are visually distinguishable and consistently reused; the meaning is clear from the text, not only from the color.
- A temporary toast has the bar at the top, it decreases from right to left and corresponds to the real time until closing. A permanent toast has no countdown bar.
- Every toast can be closed manually immediately after appearing, including from the keyboard; closing the message does not trigger another action.
- In toasts about success and error of an operation with an object, there is a clear link in the message body; its target corresponds to the specific object and is available after the operation, the NT-05 cases are taken into account.
- If the context requires undo, it is available directly in the toast body and actually returns the promised state. The display time and the validity period are aligned; closing the toast does not substitute for undo, the undo result is shown truthfully.
- The notification is accessible to assistive technologies, does not capture focus; reduced motion is taken into account.
