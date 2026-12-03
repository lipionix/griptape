# Lists

Apply this when designing and checking any lists, including any tables with items, together with the [core rules](core-theses.md). For tables, additionally apply the [table rules](tables.md).

## L-01. Highlighting the added item

If, after interacting with a form or modal window, a new item has been successfully added to the list and it is in the visible part of the list, highlight its tinted surface with a different color. The highlight must then fade out gradually, and the tinted surface must return to its original color. In a table, highlight the entire new row. The highlight confirms a successful addition and helps the user quickly find where the new item ended up.

The user must see the highlight when returning to the list after working with the form or modal window: it must not have time to fade out while the result is covered by the window.

If the new item ended up outside the visible part of the list — for example, far beyond the screen, on another page, in a collapsed group or hidden by a filter — the highlight rule does not apply. Do not scroll the list or page to the item and do not expand hidden content specifically to show it.

## Check: lists

- After a successful addition through a form or modal window, the visible new item is highlighted with a tinted surface color; in a table, the entire new row is highlighted.
- The highlight is noticeable to the user after returning to the list, fades out gradually and fully returns the tinted surface to its original color.
- When an item is added outside the visible part of the list, no highlight is required; the scroll position is preserved, and there is no transition to another page or expansion of hidden content for the sake of the new item.
