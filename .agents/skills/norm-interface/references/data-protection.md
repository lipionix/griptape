# Information protection

Read at the start of a project that stores user data, when designing deletion, archiving, overwriting, resetting or other actions that risk losing information, and also editors. These rules tie interface behaviour to the actual handling of data. Apply them together with the [core rules](core-theses.md); for dialogs — the [modal rules](modals.md), for leaving a modified form — F-04 from the [form rules](forms.md).

The recycle bin, version history and draft autosave are separate features that require their own discussion and agreement. Do not add them to a project automatically just to comply with a general information-protection principle.

## DP-01. Choosing protection by the value of the information

Before implementing a dangerous action, find out what information may be lost and how critical that is for the user and their goals. Potentially valuable information must be protected from accidental loss. Distinguish two approaches:

| Situation | Protection |
| --- | --- |
| Loss of critical information | Explicit confirmation before performing the action per DP-02. |
| Loss of less critical information that would still be a pity to lose | The ability to undo the action and restore the information afterwards per DP-03. |

Determine criticality by context and consequences, not just by the command name or the number of objects. If information is lacking, clarify the assessment with the user. The existence of restoration does not by itself cancel an agreed requirement to confirm a critical action. For ordinary changes in an editor, use Undo/Redo per DP-04; do not turn every edit into a dialog. Confirmation of leaving a form with unsaved changes is determined by F-04.

## DP-02. Explicit confirmation of a critical action

Before critical information is lost, show a modal and obtain a separate, deliberate confirmation from the interface user. Name the affected object or volume of data and the consequence; report material conditions before execution per G-03. For example: "Delete the project 'Catalogue'? Its materials will be deleted along with it" — only if this matches the actual action.

Give unambiguous actions, for example "Delete project" and "Don't delete". Do not settle for vague "Yes" and "No". Closing the window, Escape and clicking the backdrop mean refusing the dangerous action. Until positive confirmation, the data is preserved; merely opening the dialog deletes nothing. Modal behaviour — M-01 and M-02.

## DP-03. Restoration after a less critical deletion

For less critical information, provide a working ability to undo the deletion after the fact. Place it in a clear context of the action. For example, in place of a deleted catalogue object leave a placeholder "Object deleted" with an explicit "Restore" action. The user must understand exactly what will be returned; the action must also be available from the keyboard.

When placing restoration in a toast, apply NT-06 from the [notification rules](notifications.md).

Restoration must return the promised information, not just its visual row or card. Do not promise an undo that the implementation does not support. If there are time or volume limits on restoration, report them where they affect the user's decision. Check the actual result of deletion and restoration; on error, do not show a false success and give the next step per G-06.

## DP-04. Undo/Redo and discussing content restoration

In editors, provide the buttons **"Undo"** and **"Redo"**. They control the history of changes; the user must understand which action will be undone or redone. Do not confuse them with a "Cancel" button, which closes a form or aborts a flow. If icons are used, apply the [icon rules](icons.md).

When creating substantial content, discuss the need for drafts and recovery after an interruption. Agree on the set of features and the saving method separately; the volume of content by itself does not permit adding autosave, a recycle bin or version history.

If drafts are agreed, determine what is saved, under what conditions and how the user returns to work. Show the actual saving state; the start of a request does not mean success. On failure, preserve the entered content that is available and report the problem with a clear next step. Do not promise restoration after closing, reloading or a failure if the implementation does not provide it.

Undo/Redo manages the sequence of edits and does not mean there is a separate history of saved versions or autosave. A leave warning is also not a restoration mechanism.

## DP-05. Archive based on product need

Offer archiving when an object needs to be taken out of current work while keeping it for related data or for understanding past events. This is especially appropriate in large products with interdependent data. The justification is a concrete need to preserve context, not the size of the product itself. If storing archived data makes no sense for the project, do not offer an archive.

Archiving is an object state in the product; soft deletion is a way of handling a deleted record in the database. Do not use these concepts as synonyms. When agreeing on an archive, determine where the object remains accessible and how it is accounted for in related data. Keeping an object by itself does not create a history of its changes and does not allow promising a full reconstruction of past events.

## DP-06. A deliberate choice of deletion from the database

At the start of any project, find out whether it stores user data. If it does, before implementing deletion explain the two approaches to the project author in plain words and ask a direct question about the choice:

| Approach | What happens |
| --- | --- |
| Soft deletion | The record is marked as deleted, stays in the database and is excluded from normal work. Keeping it allows restoration to be provided, but by itself does not create such a feature in the interface. |
| Hard deletion | The record is deleted from the working database. It cannot be brought back by removing a mark; restoration can be promised only if a separate working mechanism exists. |

For example: "After deletion, do we keep the record in the database with a deletion mark, or delete it from the working database? In the first case, access and restoration need to be defined; in the second — the consequences for related data". Explain the consequences applicable to the project and propose a justified option, but do not choose silently. Record the answer; do not ask again about an already agreed decision without a change in conditions. If the project has no data, do not add storage or deletion mechanics for the sake of this rule.

Agree on the consequences for related records; do not delete them cascadingly without the project author understanding the actual volume of losses. Interface behaviour, confirmation per DP-02 and the promised undo per DP-03 must match the implementation. If the chosen deletion and the promised restoration contradict each other, resolve that with the user first. Hard deletion from the working database does not mean automatic deletion of copies from backup storage.

Technical definitions: [soft deletion — Microsoft](https://learn.microsoft.com/en-us/ef/core/querying/filters#basic-example---soft-deletion), [DELETE — PostgreSQL](https://www.postgresql.org/docs/current/sql-delete.html), [related records and deletion consequences — PostgreSQL](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK).

## Check: data protection

- For actions with a potential loss of valuable information, the consequences and the protection method are defined; critical actions have confirmation before execution.
- Refusal and any way of closing the confirmation leave the data untouched; the confirmation relates to the data actually affected.
- After a less critical deletion, restoration is noticeable in the context of the action and actually returns the promised information; limits are not hidden.
- In the editor both history operations work; their result is clear and their names are not confused with cancelling the form.
- The recycle bin, version history and autosave have not been added automatically. If drafts are agreed, restoration has been checked under the stated conditions, and the saving state matches the actual result.
- An archive was proposed only where there is a clear need to preserve context; it does not substitute for soft deletion or change history.
- For a project that stores data, the choice of soft or hard deletion was explained and agreed before implementing deletion; the consequences for related records and the restoration promises match that choice.
- Protection against leaving a modified form is preserved per F-04; checks that were not carried out are not claimed as done.
