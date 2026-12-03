# Icons

Read this if icons are used or planned in the interface, or a universal action needs to be denoted, for example expanding content or closing a window. Resolve the choice of foundation and conflicts with the existing design system per [G-07](design-foundation.md); control behavior per the [interaction rules](interactions.md).

## IC-01. The hint explains the meaning

For every icon, always show a hint on hover explaining its action or meaning in the current context. This also applies to icons next to text. Write "Close window", not "Cross"; "Opens in a new tab", not "Arrow".

The hover area can be the icon itself or the control containing it. For behavior, presentation and accessibility, pull in the [tooltip rules](tooltips.md), including TT-06 for the keyboard, screen reader and touch screen. Placement without clipping and preservation of the needed context are defined by [G-22](layout.md) and [G-19](elements.md).

## IC-02. First propose ready CC0 sets and Tabler Icons

As soon as it becomes clear that the interface needs icons, propose to the user a ready free set with a **CC0** license. Explain the goal: a single set helps maintain consistent style and visual weight. Before including a specific set, check the license at the primary source and save the link to it in the design system documentation. Being free does not by itself mean CC0; do not substitute another license type without agreement.

Also offer [Tabler Icons](https://tabler.io/icons) as an option of a ready set. When offering it, explicitly state its **MIT** license so that the user takes it into account when choosing; do not present Tabler Icons as a CC0 set.

Obtain the choice before creating dependent icons; continue independent work. Take into account an already agreed set or refusal in the current project and do not repeat the question for every icon. If a set is already fixed in the design system, act per G-07, do not replace it automatically.

## IC-03. Own icons continue the existing style

If the user declined a ready set, create new icons taking into account the ones already in use. Agree on the grid and sizes, line thickness and endings, corner radii, fill or outline, proportions and optical weight. If there are no icons yet, first define the shared style, then apply it consistently.

Compare new and old icons side by side at the actual interface size: identical file sizes and stroke thickness do not by themselves guarantee identical visual weight. Do not mix random styles, symbols or emoji instead of a single set. Refusing a library does not by itself permit image generation — take G-09 into account.

## IC-04. Icon matrix in the design system

Collect all used icons, library and own, into a single visual matrix on the components page. For each one, state the name, purpose, hint text and source; describe the shared style parameters and the set license once. Show the accepted sizes and applicable states on the same components that the interface uses.

When adding or changing an icon, update the matrix and the documentation. Reuse the single icon source per G-08; an edit must not require searching for independent copies across pages.

## IC-05. Denote universal actions with icons

For universal actions, prefer customary icons over separate words "Open", "Hide", "Expand", "Collapse" or "Close". For example, denote expanding and collapsing an answer in an FAQ with a chevron in the corresponding state, closing a modal window with a cross. If the purpose is clear from the icon and the context, a permanent text label is not needed either in a professional or a non-professional tool.

If there is even a slight doubt that the action will be clear to someone in the target audience, choose the presentation by the purpose of the tool:

- **Non-professional tool**, including a landing page or an interface for a broad audience: prefer an icon with a visible text label explaining the action. A hover hint does not replace this label.
- **Professional tool:** leave the icon without a permanent text label so as not to take up extra space. Explain the meaning in the hint per IC-01.

Take into account audiences and flows per [G-11](scenarios.md) and [G-12](scenarios.md). An icon replaces the universal designation of control, not the content: preserve the question text in an FAQ and the specific meaning of the target action per [I-08](buttons.md). For example, opening an application form is not by itself a reason to replace "Submit application" with an abstract open icon.

The absence of a visible label does not cancel the hint per IC-01, the accessible name of the button and the TT-06 requirements from the [tooltip rules](tooltips.md). For a toggleable action, align the icon, the hint and the accessible state with the actual expansion or collapse.

## Check: icons

- Every icon has a clear hover hint; for interactive elements it is also available on focus. The accessible name and understanding on a touch screen are preserved.
- A CC0 set and Tabler Icons have been proposed with an explicit MIT indication for Tabler, or a previously agreed choice is taken into account; for the included set a verified license is recorded.
- New icons are consistent with the existing ones in style and visual weight at the working size.
- All used icons are presented in the up-to-date matrix and reused from a shared source.
- Universal actions are denoted with customary icons per IC-05. With possible ambiguity, a non-professional tool has a visible label, while a professional one keeps the icon with a hint and no permanent label. Meaningful texts and accessible names are preserved; states correspond to the action.
