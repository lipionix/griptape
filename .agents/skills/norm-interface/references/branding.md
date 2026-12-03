# Name, logo and favicon

Read before starting interface development and during a general web interface audit. For local work, bring in the corresponding rule when the name, logo, favicon or their behavior affect the task. Apply together with the [core rules](core-theses.md). For the logo link, take into account the [interaction rules](interactions.md).

## BR-01. Agreeing the name and logo before development

Before starting development, ask the user what the project is called and what will be in place of the logo: a provided ready-made mark, a text spelling of the name or the result of a separate logo design stage. The user must know in advance and agree at least the exact text that will appear in this place.

First take into account the available context and the answers already received. If the name and logo option are agreed, do not ask the same question again. If there is no decision, obtain it before implementing dependent elements; continue independent preparatory work. Do not invent the project name, its abbreviation, slogan or temporary brand on your own. If the user has directly instructed you to propose names, present options and get a choice before using them in the interface.

## BR-02. Text logo and transition to the home page

If a ready-made logo is not provided and a separate stage of its design is not planned, use a text spelling of the agreed name. Start it with a capital letter, do not put a period at the end. Do not substitute the text with a self-made graphic mark. Preserve an explicitly agreed brand spelling and a provided logo.

Usually the logo is a link to the home page. On the home page itself, keep this link active: the user can click it to refresh the page content. The repeated transition must actually reload the page or refresh its data by application means; a mere move to the beginning of the page or no reaction does not fulfill this task. If there are unsaved changes, take into account F-04 from the [form rules](forms.md).

## BR-03. Mandatory favicon and notification indication

For every web interface, necessarily prepare and connect a favicon. If an agreed favicon already exists, use it; otherwise create it based on the agreed name and the project's styling. Do not leave the default template icon or an empty place in the tab. The absence of a separate logo design stage does not cancel the favicon and does not require replacing the text logo with a graphic one.

If the interface has a notification system, an unseen event can additionally be marked with a badge on the favicon. For example, a new message in the chat of a virtual online coworking is marked in the tab so that the user notices it even after missing the notification inside the interface. This is an additional signal, not a replacement for [notifications in the interface itself](notifications.md).

Tie the indicator to the actual state of unread or unseen content: after viewing it or marking it as read, return the regular favicon if no other such events remain. Switching to the tab by itself does not mean the message has been read. The regular icon and the variant with the indicator must remain distinguishable at the actual tab size; record them in the design system and the component catalog.

## Check: name, logo and favicon

- The name and the content of the logo place are agreed before development; there is no self-invented or imperceptibly substituted brand.
- In the absence of a ready-made logo and a separate stage of its design, text is used: with a capital letter, without a period at the end, taking into account an explicitly agreed brand spelling.
- The logo leads to the home page; pressing it again on the home page actually refreshes its content. Protection of unsaved changes is taken into account.
- In the web interface tab, the project favicon is visible, including when internal pages are opened directly. Actual display in the browser has been checked, not just the presence of the file.
- If a notification indicator is added, its appearance on a new event and its removal after viewing the last unread event have been checked. The state matches the interface, both variants are distinguishable and shown in the component catalog.
