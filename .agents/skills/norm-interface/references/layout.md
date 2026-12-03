# Viewport bounds and layers

Read via the map in the [main skill file](../SKILL.md). Each section from a G heading to the next heading of the same level contains the full rule and its checks.

## G-15. Content beyond the viewport bounds

If there is additional content beyond the viewport bound, indicate its presence and direction in the interface. The rule applies along both axes and covers the page and individual components: tables, lists, galleries, panels and other areas. Do not rely on the scrollbar alone: it may be hidden or barely noticeable.

Choose a suitable hint at the edge beyond which content is hidden: for example, a local light shadow or an arrow in the direction of the continuation. If the content slides under a pinned panel, place the hint on its edge facing the scrollable content: on the bottom panel — at the top, on the top panel — at the bottom. The hint must mark the continuation rather than look like decorative framing. If the arrow is styled as a scroll button, it must actually move to the hidden content; apply the [interactive element rules](interactions.md) and the [icon rules](icons.md).

Limit the shadow to the width or height of the corresponding area and choose the minimum strength at which the signal is distinguishable. Preserve the readability of neighbouring content; do not create a wide dark band along the window edge and do not shade the whole perimeter of a panel for the sake of one scroll direction. For example, for a bottom sticky "Total" row the shadow runs above the row, within the width of the table, not below it along the bottom edge of the window.

For example, in a wide table the last visible column may end exactly at the right edge of the screen. Such an edge creates a false impression that the table has ended. A shadow or arrow on the right must indicate the presence of the following columns, even when none of them is partially visible.

Align the hints with the actual position of the content: show the continuation only in the directions where it exists. On scroll, resize and data changes, update the indication. At a reached edge, remove the continuation hint or make the corresponding scroll button clearly unavailable; if all the content fits, no hint is needed. A necessary permanent panel divider may remain: separating the panel and signalling hidden continuation serve different functions. Do not add a shadow only to repeat an already marked boundary. The hints themselves must not interfere with reading and clicking the content.

### Check

- The presence and direction of content beyond the edge are clear without a noticeable scrollbar, including when an element ends exactly at the viewport bound. Under G-15 the hints correspond to the continuation at the start, middle and end of scrolling, after resizing and data changes; when there is no continuation they disappear or become unavailable. The shadow of a pinned panel is on the side of the scrollable content, limited to the needed area, and does not shade neighbouring rows or the whole window edge. A permanent divider is not mistaken for a continuation signal.

For pinned elements, be sure to inspect the states before pinning, during pinning and at the container's end boundary. Separately check the sides, extent and strength of the shadows per G-15, the horizontal lines of a table header per T-03–T-04 and the background behind the rounded corners per G-23. Check the content passing under the panel and a short set that needs no continuation hint. The initial screen or the presence of CSS properties does not confirm that the states are correct during scrolling; in the evidence, state the states you inspected and the result.

## G-21. Scrolling only when space is genuinely insufficient

If the content together with padding, borders and panels fits in the available area, there must be no extra vertical or horizontal scrollbars. Apply this to the page, modals, tables and other containers. Do not create internal scrolling by arbitrarily lowering the height or width of a block when the available space allows showing the content in full. When space is genuinely insufficient, keep the necessary scrolling and access to all elements.

When an extra scrollbar appears, find the specific scrollable container and the cause of the overflow: size constraints, padding and borders beyond the set size, minimum sizes of flex/grid items, protruding child elements or a forced `overflow: scroll`. Check both axes, including a small few-pixel overflow. Choose constraints based on the available space; do not mask the error by hiding the scrollbar or clipping the content through `overflow: hidden` / `clip`.

Check layouts with a sticky header, footer or action bar especially carefully. A sticky element keeps its space in the flow: do not add a second compensating margin to it as if it were taken out of the flow. Check the combined sizes of the panels and content, the selected scroll ancestor and the nested wrappers; the pinning itself must not create unnecessary scrolling. For example, a short modal that fits entirely in the viewport must not get a scrollbar on the right only because of how the height of its header, body and actions is calculated.

Check the result in the browser: compare `scrollHeight` with `clientHeight` and `scrollWidth` with `clientWidth` for the document and the relevant containers, then check the visible scrollbars, actual scrolling and content accessibility. The absence of a visible scrollbar alone is not enough: it may be hidden by system settings or CSS. Check short and long content, window resizing, text zoom and the appearance of dynamic messages.

### Check

- Under G-21, with sufficient space there is no extra scrolling along either axis, including with sticky panels and nested wrappers. When the window shrinks or the content grows, the needed scrolling works and all content is accessible; the error is not masked by a hidden scrollbar or clipping.

## G-22. Pop-up elements are not clipped by containers

Render tooltips, context menus, dropdowns and other pop-up elements in the top layer of the corresponding interface context. They must appear above the content they relate to, including sticky panels, and must not be clipped by the bounds of parent cards, tables, scrollable areas or modals.

Choose up front a rendering method that does not depend on clipping ancestors: an overlay layer provided by the library, a portal outside such a container or a suitable browser top-layer mechanism. A large `z-index` on its own does not eliminate clipping through `overflow` / `clip-path` and does not move an element out of its parent stacking context. Agree on the layer order within the shared system, do not pile up arbitrary `z-index` values on every component and do not disable the parent's needed scrolling or clipping for the sake of one menu.

For an element inside a modal, use a layer compatible with that modal: a simple move into `body` does not guarantee display above a modal dialog in the browser top layer. Preserve the connection to the triggering element, keyboard control and correct focus behaviour. The pop-up element must stay within the context of the active window and must not cover other windows without reason.

Also account for the viewport edges: when space is short, change the expansion side or shift the element, preserving content accessibility and the link to the source. Limit the width and height to the available area, allow text wrapping; do not let a long label stretch the pop-up element beyond the window. Choose sizes based on the content and the adopted design system, without a universal limit for all components. These requirements also apply to contextual navigation, submenus, popovers and other similar elements.

Update the position and size constraints on scroll, window resize, text zoom and content loading. If the pop-up content still does not fit, provide access to it in line with G-21 or choose a more suitable component. Preserve access to actions and the ability to close; rendering above a container must not create extra page scrolling. Preserve, per G-19, the context that needs to be seen at the same time as the pop-up element.

### Check

- Under G-22, pop-up elements, including contextual navigation and submenus, have been checked at the container and viewport edges, inside a scrollable area and a modal, next to sticky panels. Long text wraps, and the content and actions are fully accessible or accessible through their own necessary scrolling. Elements are not clipped by ancestors and keep the correct layer, position and size after scrolling, window resize, text zoom and data loading.

## G-23. Background behind rounded corners

Beyond the rounded contour, the surrounding surface must continue without stray colour patches. For a component on the page this is the page background; for a component inside another surface it is that surface's background. The wrapper's rectangular fill and inner backgrounds must not protrude beyond the rounding. When the theme changes, use the actual surrounding background rather than a colour picked once.

On a pinned opaque panel, the scrolling rows must not show through in the corners where the surrounding surface's background is expected. Check the layering before pinning, while content passes under the panel and at the container's end boundary. A `border-radius` in the code alone is not enough. Fixing the corners must not break the pinning, create extra scrolling per G-21 or clip pop-up elements per G-22.

**Example of an error:** beyond the bottom rounded corners of a light "Total" row, white rectangular patches or moving rows are visible against the page's grey background. **Fix:** ensure a continuous page background behind the total's contour and check both corners while scrolling. Deliberate transparency of a component is acceptable if its styling provides for it; an accidental wrapper colour is not such a solution.

### Check

- Under G-23, beyond the rounding the expected surrounding surface background is visible, with no rectangular wrapper patches and no rows accidentally showing through. All corners, supported themes and pinned states have been inspected; the fix did not break scrolling or the display of pop-up elements.
