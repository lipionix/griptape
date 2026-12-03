# Editors and Preview

Read this when creating or checking editors and settings whose result the user must evaluate visually: a character's appearance, site styling, subtitle style and other similar flows. Apply it together with the [core rules](core-theses.md) and the [interaction rules](interactions.md). For entering parameters use the [form rules](forms.md), for Undo/Redo and change protection — the [data protection rules](data-protection.md).

## ED-01. The editing result is always visible

If changing parameters requires a visual evaluation, keep the current result in a constantly visible area while adjusting. Changes must be reflected in the preview immediately; the user must not have to scroll the page back and forth to compare a setting and its effect. Having a preview somewhere on the page does not by itself satisfy this rule.

Choose the layout by device and task. For example, on a wide screen of a site editor, keep the preview on the right visible regardless of scrolling the settings on the left. On a phone, when the main preview leaves the screen, you can show a compact version of it in a pinned plaque. The top-right corner and a translucent tinted surface are a possible solution for a character, not a universal requirement for any editor. If the main and compact versions coexist, they use one state and show one result.

The preview must be large enough and contrasty enough to evaluate the property being changed. Choose its size and position so that it does not cover fields, labels and actions and leaves enough room for working with the settings. If space is insufficient, adapt the layout while keeping the ability to change a parameter and see the result at the same time; do not shrink the preview into an uninformative thumbnail.

If the current content has no object on which the setting's effect can be seen, automatically substitute a suitable demonstration example. For example, when adjusting subtitle color and size, show a sample text even when the current frame has no subtitles. The example must reflect the chosen parameters and be marked as an example; it does not replace or change real user data.

## Check: editors

- When each visual parameter changes, its result is visible immediately; the preview matches the current settings.
- At the start, middle and end of a long settings area, the result remains in the accessible area of the screen. No return scrolling is required to evaluate it.
- On wide, narrow and short screens, including when the on-screen keyboard appears, the preview remains informative and does not overlap the controls.
- When switching between the main and compact preview, parameters are not reset and the result does not diverge; the spatial transition follows I-05.
- When no suitable real content is available, an explicitly marked example is shown on which setting changes are distinguishable.
