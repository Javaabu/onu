import type { Lines } from "../../i18n/types"

export const form = {
  // Form + validation summary
  submit: "Submit",
  submitFailed: "The form could not be submitted.",
  errorSummaryTitle: "There is 1 problem with this form|There are :count problems with this form",
  errorSummaryHint: "Fix the highlighted fields and try again.",
  // Buttons
  opensInNewTab: "(opens in a new tab)",
  // Label
  optional: "(optional)",
  // Save bar
  unsavedChanges: "Unsaved changes",
  noChanges: "No changes yet",
  changeCount: "1 unsaved change|:count unsaved changes",
  changeTo: ":field changes to :value",
  changeCleared: ":field is cleared",
  showChanges: "Show changes",
  discard: "Discard",
  saveSucceeded: "Changes saved",
  saveFailed: "Your changes were not saved. Please try again.",
  leaveTitle: "Leave this page?",
  leaveMessage: "You have unsaved changes. Leave anyway?",
  leave: "Leave",
  stay: "Stay on page",
  // Autosave indicator
  autosaveIdle: "No unsaved changes",
  autosaveSaving: "Saving…",
  autosaveSaved: "Saved",
  autosaveSavedJustNow: "Saved just now",
  autosaveSavedAgo: "Saved :time",
  autosaveError: "Couldn’t save changes",
  // Repeating group
  addItem: "Add item",
  itemLabel: "Item :index",
  removeItem: "Remove item :index",
  moveItemUp: "Move item :index up",
  moveItemDown: "Move item :index down",
  itemAdded: "Item :index added",
  itemRemoved: "Item :index removed",
  itemMoved: "Item moved to position :index",
  noItems: "No items yet",
  maxItems: "Up to 1 item|Up to :count items",
  minItems: "At least 1 item|At least :count items",
  // Inline edit
  edit: "Edit :label",
  editValue: "Edit :label: :value",
  emptyValue: "Empty",
  saveEdit: "Save",
  cancelEdit: "Cancel",
  inlineEditHint: "Press Enter to save or Escape to cancel.",
  inlineEditHintMultiline: "Press Ctrl+Enter to save or Escape to cancel.",
  inlineEditFailed: "Couldn’t save. Please try again.",
  inlineEditSaved: ":label saved",
} satisfies Lines
