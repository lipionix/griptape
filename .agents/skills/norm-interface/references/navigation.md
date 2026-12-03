# Page and list navigation

Read when designing or checking long pages, lists with loading and pagination. The rules for loading and pagination apply regardless of page height. Apply together with the [core rules](core-theses.md) and the [interaction rules](interactions.md). The page header remains a reusable component per G-08; the rules for pinning contextual table headers and form panels are described in the respective sections.

## N-01. Returning the header when scrolling up

On a long page, when scrolling down, the header goes beyond the top edge of the screen. When scrolling up, it returns from the top anywhere on the page: its offset and the opening part directly follow the distance scrolled up. The user gets access to the header with a small reverse movement, without returning to the beginning of the page.

Control the position of the header by the distance traveled, limiting it to the actual height of the header. Do not trigger a full appearance on a single direction-change event and do not add a separate time-based animation, delay or inertial "catching up". If scrolling stops, the appearance also stops; when the direction changes, the movement continues from the current position without a jump. At the beginning of the page the header is fully visible.

The appearance and hiding of the header must not change the position of the content with a jerk. Take into account the change in the height of the header itself and neighboring pinned elements so that they do not overlap each other and the controls remain accessible.

## N-02. Return to the beginning of very long content

For pages or lists dozens of screens long, immediately offer the user an "Back to top" arrow button that returns to the beginning of the corresponding content. Take into account an already agreed decision. If the function is included in the project, place it in an accessible place in the visible area, usually at the bottom edge, without overlapping the content and other actions.

Start revealing the button after scrolling approximately the second or third screen. Tie the degree of reveal to the position within the given scroll-down range, not to elapsed time: further scrolling gradually opens the button, stopping preserves the current degree of visibility. After passing the range, the button is fully visible; when returning through this range, visibility likewise depends on position. Do not trigger automatic appearance on a timer when crossing the threshold.

Determine the threshold relative to the height of the visible area. A reveal range of about 50–200 px is a guideline for tuning to the design and device, not a mandatory universal value. On press, perform a clear scroll to the very beginning of the page or the controlled list per I-05, taking into account the reduced-motion setting. For the arrow, use the accessible name "Back to top" and a tooltip per the [icon rules](icons.md).

Add a "Back to top" button or link in the footer only if there is no button with the same function that appears when scrolling down. If such a button already exists, do not duplicate it in the footer; check that it remains accessible near the footer as well. Identical elements must not repeat without independent benefit in each place.

## N-03. Choosing pagination or loading

Choose between pagination and loading by the type of interface and the user's task. Consider whether sequential viewing of a continuing list is needed or a transition to a specific part of the set with the ability to return to it. Do not assign one method to all lists regardless of the flow.

When loading the next portion, always use an explicit button, for example "Show more". By default, do not load new items automatically on scroll or when approaching the end of the list. The user controls the continuation of viewing and can reach the content below the list, including the footer.

Exception: automatic loading without a button is permissible if the interface is specifically an infinitely loading list and there is no footer at the bottom. Both conditions must hold for the exception. For a finite set, after receiving the last items, no longer offer loading of a continuation.

## N-04. Volume and quick transitions in pagination

In pagination, immediately show the total number of pages and the current page, for example "Page 3 of 24". Provide quick transitions to the first and last pages. The user must understand the volume of the set and have the ability to go to its edges without sequential paging.

It is not necessary to display all page numbers at once: a compact set with ellipses is acceptable, as long as the total number and the current position remain clear and the first and last pages are directly accessible. On the extreme pages, the corresponding transition may be unavailable. When filtering, changing data or the number of items per page, consistently update the total number of pages, the current position and the transition targets; do not leave the user on a non-existent page.

## N-05. Choosing the number of items per page

With a large number of pages, it is desirable to add a separate control for choosing the number of items per page next to the pagination, for example "Per page". Choose the available values by the nature of the data, the density of the interface and the loading capabilities; a universal set of sizes is not required.

Changing the value must actually change the number of displayed items and consistently recalculate the pagination per N-04. Preserve the active filters and sorting; after recalculation, the current page must remain within the allowable range. The control must clearly relate to the page size so that it is not confused with the total number of found records.

## Check: navigation

- At the beginning of the page the header is visible; when moving down it hides, and in the middle and at the end of the page it returns proportionally to scrolling up.
- A small reverse movement opens the corresponding part of the header. Stopping and changing direction do not trigger animation finishing or a jump; the content does not shift with a jerk.
- For very long content, a return to top is offered. For the accepted decision, the button appears in the chosen range after the second or third screen and remains accessible below it.
- At the same position within the range, the visibility of the button is the same regardless of scroll speed and waiting time. Reverse movement correctly changes visibility.
- Narrow and short screens, a change in header height, neighboring pinned elements and visible keyboard focus have been checked. Hidden elements do not leave invisible hit areas.
- The button returns to the beginning of the needed page or list; its name and tooltip are clear, the scroll behavior takes reduced motion into account.
- The footer has no duplicate "Back to top" button or link if a return with the same function already appears on scroll; the existing button is accessible near the footer as well.
- The choice of loading or pagination corresponds to the flow. Loading is triggered by the "Show more" button; the automatic option applies only to an infinite list without a footer. A finite list does not promise a continuation after the last portion.
- In pagination, the total number of pages and the current page are immediately clear, and there are direct transitions to the first and last. This is preserved on a narrow screen and after filtering or a change in the data set.
- With a large number of pages, the choice of the number of items per page has been considered. If the control is added, it changes the page volume, recalculates the pagination and preserves filters and sorting; there are no transitions beyond the set.
