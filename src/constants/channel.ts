/**
 * The matchmakers' channel works like a group chat. A message can be edited by its author for this many minutes
 * after it was written (the database enforces the same number in migration 041: keep them equal).
 * Deleting: the author, or the site administrator for any message.
 */
export const CHANNEL_EDIT_WINDOW_MINUTES = 15
