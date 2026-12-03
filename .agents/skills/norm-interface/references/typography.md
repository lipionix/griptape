# Text and Typography

Read this if the interface has text, numbers, dates or labels, regardless of the component type. Determine the order of information and the need for explanations by G-03 and G-04 from [core rules](core-theses.md). For error messages, also load [G-06](elements.md).

## TXT-01. Typographic treatment of the entire interface

Set all displayed human-readable text typographically: headings, labels, buttons, messages, tooltips, tables, numbers and dates. Process both static strings and values that appear after loading, computation or user actions.

Follow the language of the text, the rules of typesetting and the adopted design system; for a screen interface, check the result when the width changes. Do not change the meaning, the precision of numbers or the source data for the sake of presentation. Do not subject code, URLs, identifiers or input field contents to blind character replacement.

## TXT-02. Non-breaking semantic ties

For Russian text, keep related parts on one line using a non-breaking space:

- Digit groups in quantities: `176 000`, `2 406 000`. Do not break years and identifiers as quantities.
- A number and a currency or unit symbol: `176 000 €`, `12 kg`, `30 min`.
- A day and a month name, including the abbreviation: `21 February`, `21 Feb`.
- A short preposition or conjunction with the following word: `in the project`, `on the page`, `and more`. Tie particles by meaning: `not ready`, `ready yet`, `would have done`. Do not determine the tie by word length alone.

By default use U+00A0; for digit groups U+202F is acceptable if it matches the adopted style and is distinguishable in the chosen font. Check the actual characters in the resulting text: a CSS no-wrap restriction does not replace non-breaking spaces. Do not glue whole sentences into non-breaking chains. If a tied fragment does not fit, reconsider the width or the presentation format, keeping the meaning and significant ties.

## TXT-03. Typesetting marks

In ordinary Russian text use guillemets «…», and inside them low quotes „…“. Distinguish the hyphen inside a word, the dash in a sentence and the mathematical minus; do not replace them with a single mark. Remove accidental double spaces and check spaces around punctuation. For other languages apply their typesetting rules; automatic processing requires checking in context.

## TXT-04. A limited palette of text styles

Aim to use no more than four distinguishable typographic variants on a page. A variant is a combination of typeface, size, weight and style, not just a separate font. Reuse styles for identical roles; do not create a separate variant for a column or component without a semantic need.

Four is a guideline, not a hard limit. Additional variants are acceptable when they help a necessary hierarchy, readability or a specific flow. Do not degrade the interface for formal compliance with the number; apply the rule taking the adopted design system into account per G-07. Before adding a new style, check whether the task can be solved with an existing one.

Proportion headings and spacing to the task and the available space. For working forms and modal windows, prefer compact solutions from the existing palette; do not carry the large headings and big spacing of presentation pages into them by default. Compactness must not degrade readability and ease of control.

## TXT-05. No decorative separators

Do not insert decorative separators between parts of a heading, label or related values: middle dots, bullets, vertical bars and similar characters. If the relation is clear without an extra mark, use an ordinary space or a natural wording. For example: «Projects 2025» instead of «Projects · 2025».

Keep the marks required by meaning, punctuation rules, data format or for denoting navigation structure. Do not substitute one decorative separator for another.

## TXT-06. Polite address in the formal second person

In Russian-language interface texts, address any user with the polite plural form «vy» by default. This applies to headings, instructions, hints, errors, notifications and dynamic messages. Agree pronouns and verbs with the address form, for example «Your projects», «Choose a project», «Check the data». Neutral names without address, for example «Save» or «Settings», are acceptable.

Address the reader with the informal singular form «ty» only on the explicit request of the skill's user to use this form in the interface. With a friendly tone, informal subject matter or a young audience, keep «vy» by default. The same rule applies when the skill's user themselves writes «ty» in correspondence.

## TXT-07. Gender-neutral wording

In a Russian-language interface, do not use wording that indicates the male or female gender of the user. This applies to verbs, adjectives and participles, including in text in the user's own voice. Choose a neutral construction: «I accept the terms of the user agreement» instead of «I agree to the terms», «I confirm that I have read the document» instead of «I have read the document». Choose the address form by TXT-06.

Do not use endings in brackets or with a slash, for example «read(a)»: reword the text naturally. Keep the meaning of the action — confirming familiarization and accepting terms are not interchangeable. The rule concerns indicating a person's gender; the grammatical gender of objects in messages such as «Request sent» or «File saved» is acceptable.

## TXT-08. Numerals and dependent words

Choose the wording by the nature of the interface and the requirements for text stability:

- **Connected, conversational text:** agree words with the number — «1 day», «2 days», «5 days», «21 days», «22 days», «25 days». Take the whole phrase into account and update the forms when the value changes. Do not choose the ending by the last digit alone: «11 days», «12 days», «14 days».
- **Formal, concise presentation with a constant label:** if a change in the length of dependent words is undesirable, separate the label from the value — «Days left: 3», «Number of projects: 21». The label stays unchanged when the number changes. Do not replace correct agreement with an erroneous construction like «21 day» in connected text.

Apply the chosen method consistently to indicators of the same kind. A constant label eliminates a change in its length, but does not guarantee the stability of the whole line: also account for the number of digits and line breaks. Preserve non-breaking ties of a number with a word or unit per TXT-02.

## TXT-09. Wrapping in bulleted lists

In a bulleted list, the bullet occupies a separate place on the left, the text is on the right. All lines of one item start on the same vertical: the second and subsequent lines align with the start of the first line's text and do not go under the bullet. The marker belongs to the first line of the item. Observe this alignment separately at each nesting level.

Use the list's native marker or separate columns for the marker and the text in custom layout, preserving list semantics. Do not type the bullet as an ordinary character at the start of a text line and do not imitate indentation with spaces or manual line breaks. The alignment must hold when the width, text length and zoom change.

## TXT-10. Useful information at the start of the page heading

Start the page heading with information that helps recognize its content: the names of the current section, object or task, and, if needed, a meaningful status. Place general words and the service name after this part if they are needed. This order is especially important in the browser `<title>`: when the text is shortened in the tab, the useful part must remain at the start.

For example, in the heading of a mail page, put «Inbox (1)» first, then the service name. Do not start every tab with the same product name, pushing the information that distinguishes them to the end. Add a counter or status only when it benefits the task per G-04 and keep it up to date when the page or data changes.

## TXT-11. Left-align most text

By default, left-align most interface text: paragraphs, explanations, instructions, messages and multiline labels must have a stable line start. Do not center all the text of a card, form or modal window just because the container itself is centered on the screen.

Choose centering for a specific compositional task, for example a short standalone heading, and do not extend it automatically to neighboring texts and form elements. Keep special alignment rules by role: numeric table columns — T-01, the label column to the left of fields — F-12, a checkbox with a label — F-13. Check the actual result after line breaks and width changes.

## TXT-12. Bold only for semantic emphasis

Use bold and semibold weight where attention really needs directing: in headings, subheadings and important text fragments. Each such emphasis must have a clear role in the hierarchy per [G-14](elements.md). A short label, a number or belonging to a separate component does not by itself require increased weight.

If a tinted surface, border, pill shape or separate block already provides the needed emphasis, do not duplicate it with bold text. In pills, badges and auxiliary item counters, use the normal weight by default: these elements convey context and must not compete with the main content. For example, the number of records next to a list heading must not automatically inherit its boldness. Having a heading inside a card is acceptable: it sets the hierarchy inside the block, but is not a reason to bold all the card's text.

Check the actual weight, including inheritance from the parent and component library styles. Remove automatic bold or semibold styling from auxiliary labels and indicators; do not replace it with another unnecessary emphasis. Keep normal text readable, without trying to make it secondary through too weak contrast.

## TXT-13. Alignment reference by element role

Before aligning, determine what needs to be matched: text baselines, the optical centers of visible shapes or the outer boundaries of components. For neighboring labels read as one line, the initial reference is a shared baseline; for an icon with a label in a button — an agreed optical center by height; for standalone plaques and controls, alignment by their visible boundaries is acceptable. Do not apply one method to all combinations automatically.

An invisible `span` or `div` wrapper does not by itself change the alignment reference. Account for empty space in a text block and inside the SVG: identical container positions do not yet guarantee an even position of letters and artwork. A visible tinted surface or border, by contrast, can make the component's boundaries an independent reference.

Distinguish centering **by height** — relative to the horizontal line through the middle of the component — and **by width** — between its left and right edges. State the needed axis and the objects being aligned instead of an ambiguous «centered».

## TXT-14. Heading and counter: baseline and plaque boundaries

This rule defines the alignment of an existing "name + counter" pair. Determine the choice of name for the number of records and the absence of an extra heading for the sake of an indicator by T-07 from the [table rules](tables.md).

Align a text counter without its own visible plaque, for example the number in the combination «Portfolio 15», with the heading on a shared baseline, including when the font sizes differ. The baseline is the support of the main parts of the letters; descenders, for example on «p» and «y», go below it. Do not substitute the bottom edge of the text container or the lowest pixel of the label for it. In a horizontal flex row, `align-items: baseline` is suitable for such alignment, but the choice of the layout itself must account for wrapping per TXT-17.

For a counter in a visible plaque, separate two tasks: aligning the number inside the plaque and positioning the plaque relative to the heading. Compositionally acceptable options are a shared baseline of the labels, the bottom edge of the plaque on the heading's baseline or agreement by height center. Choose a meaningful option and apply it consistently to components of the same kind; having a background does not by itself prescribe a single option.

If the heading is multiline, determine the counter's anchoring to a specific line. For an indicator requested at the end of the text, TXT-17 is mandatory; do not center it by the height of the whole text block.

## TXT-15. Optical alignment of text and icon in a button

In a button, the text and the icon artwork must be perceived as one line, without the feeling that one element is raised or sunken. Agree their optical centers by height and the position of the whole group inside the button. Check the visible artwork: icons in identical SVG containers can have different internal padding and distribution of visual weight. Agree the icon style and sizes per the [icon rules](icons.md).

Use `align-items: center` as the initial placement method, not as proof of visual accuracy. Font metrics and `line-height` leave space around letters. To control it you can apply `text-box-trim` and `text-box-edge`, for example with references to cap height and baseline, checking support in target browsers and behavior without these properties. Implementation details are in the [CSS text-box-trim description](https://developer.chrome.com/blog/css-text-box-trim).

By width, distinguish centering the "icon + text" group and centering the label itself relative to the button. For a compact button sized to its content, initially treat the icon and text as a single group. If the label must sit exactly at the middle of the button, give the icon its own place and balance the side areas: a one-sided icon must not shift the label's center. Do not substitute one option for another automatically.

## TXT-16. Stable alignment and shared optical corrections

Rely on the stable metrics of the chosen text style. Do not recompute the position of each label by its extreme visible pixels: letters with descenders must not make neighboring labels jump. Check alignment with the actually loaded font, different labels, letters with descenders, counters `1`, `15`, `999`, the provided component sizes, and changes in width and zoom.

A small optical correction is acceptable if it has a clear reason and is fixed in a shared component, text style or specific reusable icon. First check the metrics, line height and internal padding. Do not compensate for the same problem with independent offsets in each instance; changing a word or number must not require new manual tuning.

## TXT-17. An indicator at the end of text follows the last word

If an indicator, counter, badge or icon is required **at the end of text**, place it directly after the last word with an agreed small interval. When the text wraps, it follows the end of the last line. This requirement concerns the end of the text itself, regardless of the width of its container.

Keep the text and the trailing indicator in a shared inline flow. Do not separate the indicator into its own flex or grid column next to the whole text block, do not pin it to the container's right edge and do not center it relative to the height of multiline text. The indicator itself may be `inline-block` or `inline-flex` for its own internal layout; the whole text with the indicator must not thereby become an indivisible line or two neighboring blocks.

If there is not enough space at the end of the line, wrap a short trailing text fragment together with the indicator, for example by tying the last word to the indicator with a non-breaking wrapper. Do not leave the indicator alone on a new line and do not forbid wrapping of the whole text. Check short and long text, the transition from one line to two and a narrow width without overflow.

A separate column is suitable when, by the task, the indicator relates to the whole list row or card and must occupy a constant place at its edge. Do not apply this layout to the "at the end of text" indication. Choose the method of vertical alignment with the last line per TXT-13 and TXT-14.

## TXT-18. Headings and annotations without a trailing period

Do not put a period at the end of headings, subheadings and annotations — short introductory or explanatory texts for a page, section or card. Observe this rule even when such text is a complete sentence. Check landing pages and Russian-language texts especially carefully.

In an annotation of several sentences, keep periods between sentences but do not put a final period. The rule does not override the punctuation of ordinary connected text, question and exclamation marks required by meaning, or periods inside abbreviations.

## Check: typography

- Typography is applied to all interface states, including dynamic texts and values.
- Headings, subheadings and annotations have no trailing period; landing pages and Russian-language texts were checked especially carefully. Punctuation inside the text and meaningful marks are preserved.
- For heterogeneous elements an explicit alignment reference is chosen; invisible wrappers and empty SVG fields do not determine the position of visible content at random.
- A name and a text counter without a plaque stand on a shared baseline; for a plaque, the number inside and the position relative to the name were checked separately. For the number of records, the set's name per T-07 is used, without an extra heading for the sake of the indicator.
- Text and icon in a button are visually agreed by height; centering the group by width does not replace the requirement to center the label itself.
- Alignment holds when the label, number, size and width change; optical corrections are reused from a shared component or style.
- An indicator requested at the end of text follows the last word and stays with the trailing fragment on wrapping; there is no separate side column, no centering across the whole block and no overflow.
- A number is not broken across digit groups and does not lose its unit; a day stays next to the month; short function words do not dangle away from related words.
- On a narrow screen, text wraps without clipping and overflow from excessive non-breaking ties.
- Marks match the language and meaning; source values and technical strings are preserved.
- The text style palette is compact: the guideline is up to four variants per page; additional variants have a useful function, identical roles are styled identically.
- Between parts of headings, labels and related values there are no separators added only for presentation.
- Check Russian-language address, including dynamic messages. Pronouns and verbs must consistently match the «vy» form or, within the skill user's explicit request, the «ty» form.
- Texts about the user and in the user's voice are gender-neutral; there are no gendered forms like «read», «agreed» or «acquainted» and no «(a)» endings. Rewording preserves the meaning of the action.
- Numeric labels match the chosen presentation method. In connected text, 0, 1, 2–4, 5, 11–14 and 21–25 were checked; if fractional values are allowed, they were checked too. With a constant label, a change in the number does not break grammar or layout.
- In multiline bulleted list items, continuation is aligned with the start of the first line's text, not with the bullet. Narrow screen, zoom increase and nested lists were checked.
- The page heading and the browser `<title>` start with useful information about the current content; an identical prefix with the service name does not push it out of the visible part of the tab. Statuses and counters included in the heading are up to date.
- Most texts, especially multiline explanations and labels, are left-aligned. Centering is local and justified by composition; special rules for numeric columns and form elements are observed, wrapping and narrow screen were checked.
- Bold and semibold weight denotes semantic priority. Pills, badges and auxiliary counters are not bold by default and do not accidentally inherit it from a heading; a tinted surface, border or block is not duplicated by boldness for the same emphasis. Normal weight remains readable.

## Sources

These sources help apply the typesetting rules; their particular product conventions do not automatically become Norm Interface rules:

- [Kontur.Guides — screen typography](https://guides.kontur.ru/principles/text/typography/): transferring print norms to the screen, non-breaking ties and typesetting marks.
- [Artemy Lebedev Studio — on text processing by «Typograf»](https://www.artlebedev.ru/typograf/about/): quotes, spaces, dashes and short function words.
- [Kovodstvo, § 62 — screen typography](https://www.artlebedev.ru/kovodstvo/sections/62/): semantic ties of words when wrapping. Use this principle, not the outdated technical techniques from the article.
