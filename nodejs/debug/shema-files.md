# Schema: file analytics JSON

File statistics are built from each commit’s `fileChanges`. After all commits:

1. Per-file totals are finalized.
2. Each file is added to extension, subtype, live tree, or removed tree.
3. Refactor candidates are selected from the file list.

JSON report files (prefix `files-` in `nodejs/debug/json/`):

| File | Source |
| --- | --- |
| `files-files.json` | Per-path file list |
| `files-tree.json` | Live folder tree |
| `files-removedTree.json` | Deleted / emptied files as a tree |
| `files-extension.json` | Counts by file extension |
| `files-type.json` | Counts by filename subtype |
| `files-refactor.json` | Refactor candidates |

Default salary used in cost fields: `middleSalaryInMonth = 3000`, work days Mon–Fri, `workDaysInMonth = ceil(30/7*5) = 22`, `middleSalaryInDay = 3000/22`.

A **person-day** is one author on one calendar day with at least one commit that touched the path. Even a tiny change counts as a full day.

Line counts use the rewritten numstat values from `commits.json` (net add / net delete / rewrite).

---

## Shared file record

Used in `files-files.json` `list[]`, `files-refactor.json` `files[]`, and as **file** nodes inside the trees.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `id` | string | Case-insensitive path | Lowercased current path; updated on rename |
| `name` | string | File name | Last path segment |
| `path` | string[] | Parent folders | Path split on `/`, file name removed |
| `pathString` | string | Full path | Original path string with case |
| `extension` | string | File extension | Text after the last `.` in `name` |
| `type` | string | Filename subtype | Text after the last `.` in the name without extension (`App.test.tsx` → `"test"`). Empty if none |
| `lines` | number | Estimated current size | `max(0, addedLines - removedLines)` |
| `action` | string | Last git action | Last seen `A`/`M`/`D`/…. Forced to `"D"` if `lines === 0` or last action was `A`/`D` after totals (treated as removed) |
| `commits` | number | Commits that touched the file | Incremented once per file change |
| `firstCommit` | number | First touch | `milliseconds` of the first commit that created/updated the record |
| `lastCommit` | number | Last touch | `milliseconds` of the latest file change |
| `createAuthor` | string | First author | Author of the first commit that created the record |
| `createYear` | number | Creation year | `year` of that first commit |
| `tasks` | string[] | Tasks that touched the file | Unique `commit.task` values |
| `totalTasks` | number | Task count | `tasks.length` |
| `days` | string[] | Calendar days with changes | Unique `commit.timestamp` values |
| `daysByAuthor` | object | Days per author | Map author → array of unique `YYYY-MM-DD` |
| `totalDays` | number | Days with changes | `days.length` (unique calendar days, any author) |
| `money` | number | Hypothetical cost | `totalDays * middleSalaryInDay` |
| `authors` | object | Commits per author | Map author → number of file changes |
| `companies` | object | Commits per company | Map company → count (empty company keys skipped) |
| `types` | object | Commits per commit type | Map type → count |
| `scope` | object | Commits per scope | Map scope → count |
| `taskCode` | object | Commits per task prefix | Map taskCode → count |
| `addedLines` | number | Lifetime net added lines | Sum of rewritten `addedLines` |
| `removedLines` | number | Lifetime net removed lines | Sum of rewritten `removedLines` |
| `changedLines` | number | Lifetime rewritten lines | Sum of rewritten `changedLines` |
| `addedLinesByAuthor` | object | Added lines per author | Map author → sum of `addedLines` |
| `removedLinesByAuthor` | object | Removed lines per author | Map author → sum of `removedLines` |
| `changedLinesByAuthor` | object | Rewritten lines per author | Map author → sum of `changedLines` |

---

## `files-files.json`

```json
{ "list": [ /* file records */ ] }
```

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `list` | array | All tracked files | Every file record after totals, including files later marked deleted |

Internal maps (`refFileIds`, `refRemovedFileIds`, `refExtensionType`) are stripped before write.

---

## `files-tree.json` and `files-removedTree.json`

```json
{
  "tree": { /* root folder */ },
  "addedFoldersByAuthor": { "<author>": ["path", ...] }
}
```

- `files-tree.json` — files whose final `action` is not `"D"`.
- `files-removedTree.json` — files whose final `action` is `"D"` (deleted, emptied, or last action `A`/`D` after the size check).

### Root / folder node

Folder nodes have `action: "F"` and a `content` map. They do **not** have `extension` / `type`.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `id` | number | Folder id | `Math.random()` at folder creation |
| `name` | string | Folder name | Path segment; `""` for the root |
| `path` | string[] | Parent folders | Ancestors of this folder |
| `pathString` | string | Folder path | `parent/name`; root is `"/"` |
| `content` | object | Children | Map of child name → file record or nested folder |
| `lines` | number | Size of contents | Sum of child `lines` (`addedLines - removedLines`, floored at 0) |
| `action` | string | Node kind | Always `"F"` for folders |
| `commits` | number | Commits in subtree | Sum of child file `commits` |
| `firstCommit` | number | Unused on folders | Left at `0` |
| `lastCommit` | number | Unused on folders | Left at `0` |
| `createAuthor` | string | Who created the folder | `createAuthor` of the first file that created the folder node |
| `createYear` | number | Year the folder appeared | `createYear` of that first file |
| `tasks` | string[] | Tasks in subtree | Union of child task ids |
| `totalTasks` | number | Task count | Unique tasks in the folder |
| `days` | string[] | Days with changes | Union of child `days` |
| `daysByAuthor` | object | Person-days per author | Map author → **number** of unique days (unlike files, where the value is a date array) |
| `totalDays` | number | Unique calendar days | Size of the union of child days |
| `totalDaysByAuthor` | number | Person-days | Sum of per-author unique day counts |
| `money` | number | Hypothetical cost | `totalDaysByAuthor * middleSalaryInDay` (person-days, not unique calendar days) |
| `authors` | object | Commits per author | Sum of child `authors` maps |
| `companies` | object | Commits per company | Sum of child maps |
| `types` | object | Commits per commit type | Sum of child maps |
| `scope` | object | Commits per scope | Sum of child maps |
| `taskCode` | object | Commits per task prefix | Present on the node; folder aggregation currently sums authors/companies/types/scope (taskCode map is copied from the first file and not fully re-summed) |
| `addedLines` | number | Added lines in subtree | Sum of child `addedLines` |
| `removedLines` | number | Removed lines in subtree | Sum of child `removedLines` |
| `changedLines` | number | Rewritten lines in subtree | Sum of child `changedLines` |
| `addedLinesByAuthor` | object | Added lines per author | Sum of child maps |
| `removedLinesByAuthor` | object | Removed lines per author | Sum of child maps |
| `changedLinesByAuthor` | object | Rewritten lines per author | Sum of child maps |

File children inside `content` use the [shared file record](#shared-file-record). Their `daysByAuthor` values remain date arrays.

### `addedFoldersByAuthor`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `addedFoldersByAuthor` | object | Folders first created by each author | Map author → array of folder `pathString` values whose `createAuthor` is that person |

---

## `files-extension.json`

Array of extension buckets. Files named `.eslintrc`, `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json` are ignored. Files with an empty extension are ignored.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `extension` | string | File extension | From the file record |
| `task` | string | Example task | First task id of the first file seen for this extension |
| `path` | string | Example file name | `name` of the first file seen for this extension |
| `files` | number | Live files | Count of files with this extension and `action !== "D"` |
| `removedFiles` | number | Deleted files | Count of files with this extension and `action === "D"` |

Sorted by `files` descending.

---

## `files-type.json`

Array of filename-subtype buckets (`test`, `spec`, `module`, `d`, …). Files with empty `type` or names starting with `.` are ignored.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `type` | string | Subtype | Filename subtype from the file record |
| `task` | string | Example task | First task id of the first file seen for this subtype |
| `path` | string | Example file name | `name` of the first file seen |
| `files` | number | Live files | Count with this subtype and `action !== "D"` |
| `removedFiles` | number | Deleted files | Count with this subtype and `action === "D"` |

Sorted by `files` descending.

---

## `files-refactor.json`

```json
{ "files": [ /* file records */ ] }
```

Candidates for refactoring (see the article on files that win “bad-code bingo”):

1. Keep files that are not deleted, have path depth ≥ 3, have an extension, and are not `json` / `xml` / `md` / `config` and not subtype `test` / `config`.
2. Take the top 20 by `lines`, top 20 by `totalDays`, and top 20 by `totalTasks`.
3. Deduplicate, then keep files with `lines > 50` and `totalDays > 10`.
4. Sort by `totalDays` descending.

Each item is a full [file record](#shared-file-record).

---

## Notes

- File `money` uses unique calendar days. Folder `money` uses person-days (`totalDaysByAuthor`).
- Cost is hypothetical: “what this component would cost as a standalone product”. Summing folder costs does not equal project payroll, because each component is counted separately and any change on a day counts as a full day.
- `commitsByAuthor` appears on the TypeScript file-stat interface but is **not** present in the JSON output; use `authors` instead.
