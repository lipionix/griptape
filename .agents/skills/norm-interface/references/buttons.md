# Buttons

Read when choosing or checking the role, placement, label, width or styling of a button.

## I-07. Roles and placement of action buttons

In forms, dialogues and similar action groups, distinguish button roles and style them with consistent variants per [I-02](interactions.md):

| Role | Purpose | Examples |
| --- | --- | --- |
| Primary | The primary call to action that moves the user towards the goal | "Save changes", "Submit application" |
| Secondary | A secondary action, for example cancel or go back | "Cancel", "Back" |
| Danger | A destructive action with a risk of data loss | "Delete" |

Choose the styling of buttons of different roles per I-14.

In a horizontal row of actions, place primary and secondary on the left next to each other, and danger on the right, at a noticeable distance from the other buttons. The gap before danger must be larger than the interval between primary and secondary: it protects against an accidental click while working with the neighbouring actions. Distinctive styling of danger does not replace spatial separation. A destructive action keeps the danger role even if it is the primary one in the current dialogue; do not add missing actions just to complete the set of roles.

If the buttons do not fit in a modal window, first choose its width per M-06 from the [modal window rules](modals.md). When the available screen width is still insufficient, allow wrapping while keeping primary and secondary close together and keeping a separate distance to danger. Do not reduce the ease of clicking for the sake of a single row. The general protection of any elements from accidental activation is [G-10](scenarios.md); determine confirmation or recovery of data per the [data protection rules](data-protection.md).

### Check

- In action groups, primary, secondary and danger are distinguishable. In a horizontal row, primary and secondary are on the left next to each other, danger is on the right with an increased gap; when wrapping, the spatial separation of danger is preserved.

## I-08. The button label explains the result of the click

For universal actions, choose the icon and whether a visible label is needed per IC-05 from the [icon rules](icons.md). This rule about the wording of the label does not by itself require adding text to every icon.

If a button has a visible label, write what exactly will happen after the click. Name the action with a clear verb and specify its object when that helps to understand the result: "Confirm payment", "Submit application", "Save changes". Do not settle for generic "OK", "Submit" or "Confirm" when it is unclear from them what the user is confirming or starting. Keep the label short but specific enough to choose the action.

The label must correspond to the actual result of this particular click. For example, "Go to payment" is suitable for opening the next step, while "Pay" is for starting the payment. Do not promise the completion of an operation if the button only opens a form or the next screen. Apply the rule to all button roles per I-07; supplement the requirements for confirming dangerous actions per DP-02 from the [data protection rules](data-protection.md).

### Check

- The choice of icon and visible label for a universal action complies with IC-05. If there is a label, it makes the specific action and its result clear; the text matches the real behaviour and does not pass navigation to the next step off as completion of the operation.

## G-05. Button width

The user's preference is a button sized to its content with normal internal padding. Use it as the starting variant. Do not stretch the button automatically to fill a row or align with the fields. If the flow requires a wide button, justify it by the task and the composition. The primary and secondary actions must remain distinguishable regardless of their width.

### Check

- The buttons are sized to their content, or the expansion is justified by the flow.

## I-14. Styling of buttons of different roles

Distinguish primary, secondary, danger and other button roles only by background and text colours. Use one foundation for all roles with the same height, internal padding, typography and corner rounding. Determine the width per [G-05](buttons.md). When the role changes, a button with the same label must keep its dimensions.

Where possible, use buttons without a border to reduce the striped appearance of the interface. If a border is needed, use the same border for all roles. When operating with the keyboard, keep a visible focus per [I-02](interactions.md).

### Check

- Per I-14, compare variants of one button with the same label in the same state. When the role changes, only the background and text colours change. Both in a single row and after wrapping to the next line, the buttons keep a common height, and the labels are aligned vertically inside the buttons.
