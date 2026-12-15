import type { Lines } from "../../i18n/types"

export const listing = {
  // Nouns used when a component is given none
  recordOne: "record",
  recordOther: "records",

  // Search
  search: "Search",
  searchPlaceholder: "Search…",
  clearSearchInput: "Clear search box",

  // Sorting
  sortBy: "Sort by",
  sortAscending: "ascending",
  sortDescending: "descending",
  sortedBy: "Sorted by :column, :direction",

  // Selection
  selectRow: "Select :name",
  selectAllOnPage: "Select all rows on this page",
  selectAll: "Select all",
  selectedCount: ":count selected",
  clearSelection: "Clear selection",
  selectionCleared: "Selection cleared",

  // Bulk actions
  bulkActions: "Bulk actions",
  bulkConfirmTitle: ":action :count selected :noun?",
  bulkDeleteTitle: "Delete :count selected :noun?",
  bulkConfirmDescription: "This can't be undone.",
  bulkRunning: "Working…",
  bulkDone: ":action: :count :noun done",
  bulkDeleted: ":count :noun deleted",
  bulkFailed: "That didn't work. Please try again.",
  bulkApply: "Apply",
  dismiss: "Dismiss",

  // Row actions
  actions: "Actions",
  actionsFor: "Actions for :name",
  deleteRecordTitle: "Delete :name?",
  deleteRecordDescription: "This can't be undone.",
  actionRecordTitle: ":action :name?",
  restore: "Restore",
  deletePermanently: "Delete permanently",
  deletePermanentlyTitle: "Permanently delete :name?",
  deletePermanentlyDescription: "This will delete it for good. This can't be undone.",
  moreActions: "More actions",
  open: "Open :name",

  // Pagination
  showingRange: "Showing :from–:to of :total :noun",
  showingCount: "Showing :count :noun",
  showingNone: "No :noun to show",
  rowsPerPage: "Rows per page",
  pageOf: "Page :page of :pages",
  page: "Page :page",
  goToPage: "Go to page :page",
  currentPage: "Page :page, current page",
  previous: "Previous",
  next: "Next",

  // Load more
  loadMore: "Load more",
  loadMoreFailed: "Couldn’t load more. Try again.",
  loadingMore: "Loading more…",
  loadedMore: "Loaded :count more :noun",
  allLoaded: "All :total :noun shown",

  // Empty states
  emptyTitle: "No :noun yet",
  emptyDescription: "When :noun are added, they'll show up here.",
  noResultsTitle: "No :noun match your search",
  noResultsSearch: "Nothing matches “:search”.",
  noResultsFilters: "Nothing matches the filters :filters.",
  noResultsSearchAndFilters: "Nothing matches “:search” with the filters :filters.",
  noResultsHint: "Try different words or fewer filters.",
  clearSearch: "Clear search",
  clearFilters: "Clear filters",
  trashEmptyTitle: "Trash is empty",
  trashEmptyDescription: "Deleted :noun show up here.",

  // Trash link
  trash: "Trash",
  trashNotEmpty: "Trash has items",

  // Filters
  filters: "Filters",
  filtersCount: "Filters, :count applied",
  filtersTitle: "Filters",
  applyFilters: "Apply",
  clearFilter: "Clear",
  clearFilterNamed: "Clear :name",
  clearAllFilters: "Clear all",
  cancel: "Cancel",
  removeFilter: "Remove filter :filter",
  activeFilters: "Active filters",
  filtersApplied: "{0} Filters cleared|{1} :count filter applied|[2,*] :count filters applied",
  selectOptions: "Select…",
  selectedOptions: ":count selected",
  searchOptions: "Search options…",
  noOptions: "No options found",
  any: "Any",
  yes: "Yes",
  no: "No",
  dateField: "Date",
  dateFrom: "From",
  dateTo: "To",
  pickDate: "Pick a date",
  dateRangeBoth: ":from → :to",
  dateRangeFrom: "from :from",
  dateRangeTo: "until :to",
  trashedHide: "Hide",
  trashedInclude: "Include",
  trashedOnly: "Only",
  filterSubmit: "Filter",
  filterReset: "Reset",

  // Filter tabs
  filterTabs: "Filter by status",

  // Views
  view: "View",
  viewTable: "Table",
  viewList: "List",
  viewGrid: "Grid",
  viewKanban: "Board",

  // Columns
  columns: "Columns",
  toggleColumns: "Show or hide columns",

  // Export
  export: "Export",
  exporting: "Exporting…",
  exportCsv: "CSV",
  exportExcel: "Excel",
  exportPdf: "PDF",
  exported: "Export ready",
  exportGenerated: "Generated :date",
  exportRowCount: ":count row|:count rows",

  // Search results
  searchResults: "Search results",
  resultsFor: "{0} No results for “:query”|{1} :count result for “:query”|[2,*] :count results for “:query”",
  resultsInGroup: ":count result|:count results",
  showMoreResults: "Show more :group",
  loadingMoreResults: "Loading more :group…",
  shownMoreResults: ":count more :group result shown|:count more :group results shown",
  showMoreFailed: "Couldn't load more results. Please try again.",

  // Kanban / sortable
  dragHandle: "Drag to reorder :name",
  reorder: "Reorder",
  moveTo: "Move to…",
  moveToColumn: "Move to :column",
  moveItemMenu: "Move :name",
  moveItemUp: "Move :name up",
  moveItemDown: "Move :name down",
  moved: ":name moved to :column",
  movedToPosition: ":name moved to position :position of :total",
  dragInstructions:
    "To pick up an item, press Space or Enter. Use the arrow keys to move it, then press Space or Enter to drop it, or Escape to cancel.",
  dragStart: "Picked up :name.",
  dragOver: ":name is over :target.",
  dragEnd: ":name dropped.",
  dragCancel: "Moving cancelled. :name was put back.",
  columnItems: "{0} No items|{1} :count item|[2,*] :count items",
  emptyColumn: "Nothing here",

  // Tree
  tree: "Tree",
  expand: "Expand",
  collapse: "Collapse",

  // Loading
  loading: "Loading…",
} satisfies Lines
