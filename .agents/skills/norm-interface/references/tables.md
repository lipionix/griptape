# Tables

Apply when designing and checking data tables together with the [core rules](core-theses.md). For editing data inside a table, additionally use the [form rules](forms.md).

The [list rules](lists.md) also apply to tables, including L-01 for highlighting a new row after adding through a form or a modal window.

If the table uses incremental loading or page navigation, apply N-03–N-05 from the [rules for navigation over pages and lists](navigation.md).

## T-01. Alignment of numbers

Align numeric values in table columns to the right. Keep this alignment for totals and when data changes, so that values are convenient to compare vertically.

## T-02. Typography in tables

Apply the [Texts and typography](typography.md) section to headers, cells, dates, totals and other text elements of the table, including dynamic values. The non-breaking space rules are stored in TXT-02 and apply across the whole interface.

## T-03. Preserving context on vertical scrolling

If the table does not fit the viewport in height, pin elements at the top and bottom via sticky that help navigate the data. First of all, keep the column names visible; if there is useful bottom context, pin it as well — for example, significant totals or table navigation. Choose elements by their function, not only by their placement at the top or bottom.

The table scrolls together with the whole page; a sticky header and footer do not mean a separate frame with internal vertical scroll. Pin them relative to the window and only within their own table. Take other pinned panels into account; the content of pinned elements must remain readable on an opaque background and must not hinder access to rows. On horizontal scrolling, keep headers and totals aligned with their columns. On a low screen, pinned areas must not take up all the available space.

When pinning the table header to the top edge of the visible area, the header row itself must adjoin it, without an additional empty plate or strip above it. The outer paddings and decorative elements of the wrapper must not be pinned together with the header. Preserve its inner paddings, opaque background and bottom divider. A pinned header has no top horizontal divider of its own, not even a single one. If the table has an outer top border, it belongs to the table itself and scrolls with it; do not transfer it to the pinned cells or their wrapper. If there is another pinned panel above, place the header directly under it and do not duplicate its border. Check the result during scrolling: no extra lines, strips or gaps appear at the top.

Determine the direction, strength and states of hints of hidden content per [G-15](layout.md), and the background behind rounded corners per [G-23](layout.md). Check the header and totals before pinning, during pinning and at the table boundaries, including rows passing under them.

## T-04. Distinguishability of header, body and footer borders

Make the horizontal lines used by the table single and of equal thickness: outer borders, header and footer dividers, lines between rows. This is a requirement for styling the necessary lines, not for adding borders on all sides. Determine the top border of the table and the absence of a top divider of its own on a pinned header per T-03.

Convey the significance of borders with colour. For example, the provided outer borders of the table and the header and footer dividers may be darker, and the lines between rows lighter. The header and footer must be visually separated from the table body without double lines or increased thickness. The header and footer are not required to differ from each other. Avoid duplicating grouping methods per G-01; distinguish the constant separation of a panel and the changing signal of content continuation per G-15.

## T-05. Row context on hover

For tables in which the gaze moves between distant cells, add a highlight of the whole row on hover by default. It helps correlate the name of a record with its parameters, even when thin dividers are poorly distinguishable on the screen.

The highlight must unite the cells of the row, preserve text readability and differ from the selected state. It complements the constant structure of the table: without hover and on a touch screen, the belonging of data to rows must also be clear. If the row has interactive elements, support the same context when focus is inside the row; do not add static rows to the Tab order for the sake of the highlight. The presence of hover alone does not make a row clickable.

If a menu or window opens from a row, apply I-12 from the [interaction rules](interactions.md): check the removal of stale hover after closing, separately from row selection and focus inside it.

## T-06. Table space and page scrolling

Place the table in the page flow, without a separate area of internal vertical scroll. Its full height is determined by the content, and the visible part by the viewport height and the surrounding elements. Do not limit a long table to a fixed height or `max-height` with `overflow: auto` for the sake of sticky.

Take into account the minimum necessary space for readable rows and pinned context. The minimum set in the project must not turn into a height restriction or a justification for internal vertical scroll: on a low screen the table continues beyond the window and is accessible through page scrolling. Do not introduce a universal numeric minimum value.

If the table does not fit in width, ensure access to the remaining columns through horizontal scrolling. Denote the presence and direction of hidden content per [G-15](layout.md).

## T-07. Number of elements next to the header

Show the number of table records as a separate indicator next to an existing name that denotes the set being counted; the preferred place is to the right of the name. If the page header is at the same time the name of its only list or table, use it. The total row at the bottom does not replace this indicator: the user must find the number in the context of the set's name.

Do not create an additional subheader, a standalone row or a visible container only to place the counter. A technical wrapper for aligning the name and the indicator is acceptable and does not require a separate visual block. A separate header is needed when it distinguishes standalone sections and retains meaning without the indicator. For example, on a page with a single table "Income and expenses", add a common counter to this header; do not create a "Records 13" row below for the sake of the number. If counts for individual categories are needed, place them next to the corresponding names, for example "Expenses" and "Income" in a toggle; do not add such counters without usefulness per G-04.

Count data records, not headers, totals or rows that fell into the viewport. The counter must correspond to the presented set and update when it changes, including an empty result. If filters or pagination make the number ambiguous, denote which set is counted.

Determine the placement and alignment of the indicator relative to the text per TXT-12–TXT-14 and TXT-17 from the [typography rules](typography.md). The requirements for styling the indicator are not grounds for creating a new header.

## T-08. Column width by the nature of the data

Distinguish columns with a predictable limited format and columns whose width depends on the content. For the former, choose a compact fixed width by the widest admissible value, the header, the controls and ordinary paddings. Do not stretch such a column proportionally to the whole table without necessity. For example, a date like "21 Feb" does not require a large reserve for long text.

For text columns, take into account the real length of the content and reasonable wrapping; distribute the remaining space where it helps reading. Do not assign arbitrary percentages to all columns. Evaluate admissible data, not only the current sample; when the format, locale or value range changes, revise the chosen width.

## Check: tables

- Numbers and totals are aligned to the right.
- The checks of the "Texts and typography" section have been completed for all texts and dynamic values of the table.
- In a long table, column names and the chosen context elements are available while scrolling from top to bottom.
- The states before pinning, during pinning and at the table boundaries, the alignment of columns and the availability of rows on narrow and low screens have been checked. A sticky header has no top divider, strip or gap of its own; the provided outer top border scrolls with the table. The mere presence of `position: sticky` in the code is not enough to state that pinning works.
- [G-21](layout.md) and [G-22](layout.md) have been completed: sticky elements and wrappers do not create extra scrolling, pop-up menus and hints are not clipped by the table and do not go under pinned cells.
- The necessary horizontal lines are single and of equal thickness; the significance of borders and the separation of the header and footer are conveyed by colour. No extra borders have been added for the sake of T-04; the continuation signal per G-15 has been checked separately from the constant divider.
- G-15 and G-23 have been completed: on bottom sticky totals, the shadow, if it denotes hidden continuation, is at the top within the table and disappears when there is no continuation. Behind rounded corners the expected surrounding background is visible, without wrapper stains and showing-through rows; both bottom corners have been inspected during scrolling.
- The highlight unites the row and helps link distant cells; the table remains clear without hover. Check the readability of the highlight in the supported themes.
- The table is in the page flow without internal vertical scroll; the header and totals are pinned while the page scrolls, and all rows remain available on a low screen.
- When overflowing in width, all columns are available through horizontal scrolling; the check of hints of hidden content per G-15 has been completed, including the coincidence of the column border with the edge of the visible area.
- Next to the existing name of the set, the current record counter is visible; its value and counting scope are clear after search, filtering and with an empty result. The page header has been used if it already names the only table; there is no extra subheader for the sake of the counter. Counts of individual categories, if needed, are tied to their names; the total row does not serve as the only source of the number.
- Compact columns do not get extra width when the window expands; admissible values, headers and controls fit, and text columns have enough space for reading.
