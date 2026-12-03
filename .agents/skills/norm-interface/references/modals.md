# Modal windows

Read when creating or checking modal windows. Apply together with the [basic rules](core-theses.md) and [interactive elements](interactions.md). If there is data entry inside, additionally read the [form rules](forms.md).

Whether a confirmation dialog for a dangerous action is needed and what it should report is determined by the [data protection rules](data-protection.md). Closing such a dialog by the background, Escape or the close button cancels the confirmation and does not perform the dangerous action.

When showing the result of working with a form, determine the choice between a modal window and a toast by NT-01 from the [notification rules](notifications.md).

## M-01. Closing and data protection

Determine the styling of the close button by IC-05 from the [icon rules](icons.md).

A click outside the modal window and Escape trigger its closing. If there are unsaved changes, apply confirmation per F-04: these exit methods must not bypass data protection. Escape acts on the topmost open window; closing the leave confirmation returns to the original form, keeping what was entered.

## M-02. A click on the background is not the end of a selection

Close the window by the background only on a full click: press and release happened outside, without dragging or a cancelled gesture. Do not close on a single mouseup/pointerup beyond the window boundary.

If a gesture started inside the window, its completion outside does not close the window and does not trigger the leave confirmation. This is especially important when selecting text in a field. Treat the mouse and other pointers the same way; protection of unsaved data does not replace correct click recognition.

## M-03. Header and actions in a tall modal window

For a form taller than the available area, pin the header with the title and close; coordinate pinning the actions per F-05. Visually separate both panels from the content and apply the height limits from F-06. If they are exceeded, the whole window with the form scrolls as a whole without pinning the header and actions. Do not hide fields, consent and error messages behind the panels.

## M-04. The background yields attention to the modal window

When a modal window opens, use the most pronounced dimming or blurring of the background that suits the chosen design. The window must become the unambiguous focus of attention; text, images, bright accents and motion behind it must not compete with its content. A weak decorative layer is not enough if the background keeps distracting.

Choose the intensity for the real background and the design system, without a universal dimming percentage or blur radius. Affect the background behind the window while keeping the window itself sharp and readable. Cover the whole visible background area, including after scrolling and screen resizing.

## M-05. Do not assign initial focus to the close cross

When a modal window opens, do not make the close cross the active element: do not assign it initial focus, including through the component's default behaviour.

## M-06. Width by content and ease of interaction

The width of a modal window may vary to suit the content and the flow. Do not keep an arbitrarily chosen narrow width if a small widening improves the layout, readability and ease of interaction. For example, if the buttons wrap one under another and there is room in the viewport, make the window a little wider to place them in one row with grouping per [I-07](buttons.md).

Choose the width within the available viewport, keeping margins from its edges. Do not widen the window beyond the screen and do not worsen content readability for the sake of one row of buttons. If there really is not enough room, adapt the layout and allow wrapping, keeping dangerous actions separated. Check the result with real button labels, long content and on a narrow screen; a single fixed width for all modal windows is not required.

## Check: modals

- A clean window closes by the background and Escape; a modified form asks for confirmation and keeps the data when leaving is declined.
- Selecting text from a field outward, dragging and a cancelled gesture do not trigger closing or confirmation.
- Escape in the confirmation closes only the confirmation; focus and data return to the original window.
- The placement of actions is coordinated per F-05; panel boundaries, the F-06 limits and the transition to scrolling the whole window when space runs out have been checked, including errors and a smaller viewport.
- [G-21](layout.md) and [G-22](layout.md) are done: a short window does not get extra scrolling because of pinned panels or wrapper sizes; hints and menus inside the window are not clipped by its boundaries and are displayed in the correct layer.
- Dimming or blurring is as pronounced as the chosen design allows: the window keeps visual priority on light, dark, saturated and moving backgrounds. The window itself stays sharp and readable, the background is processed across the whole visible area.
- When the modal window opens, the close cross does not receive initial focus.
- After closing, the I-12 check from the [interaction rules](interactions.md) is done: the source element does not keep a stale hover; restoration of keyboard focus works regardless of hovering.
- The width is chosen for the content: buttons are not wrapped only because of an arbitrarily narrow window when it can be widened a little. On a narrow screen the window stays within the viewport, actions are available and grouped per I-07.
