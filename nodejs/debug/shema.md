# Schema: overall analytics JSON

Commit-level statistics written under `nodejs/debug/json/` (no `files-` prefix). Input is the parsed commit list from `commits.json`. Regular commits feed most dimensions; system commits (`commitType`) feed PR, release, week PR counts, and hosting-service history. Author `"GitHub"` is skipped after server stats.

Default payroll settings: `middleSalaryInMonth = 3000`, work days Mon–Fri, `middleSalaryInDay = 3000/22`.

A **person-day** is one author on one calendar day with at least one commit.

Day span helper: `getDaysBetween(from, to)` = `ceil((to-from)/ONE_DAY)` if `to > from`, else `1`.

Fractional day helper `getDaysFromTo`: if delta `< 1 day` return `0.5`; otherwise round the fractional part to `0.5` or `1`. Optional `k` subtracts `k` when the rounded value is larger than `k`.

---

## Files in this set

| File | Root type | Content |
| --- | --- | --- |
| `firstLastCommit.json` | object | First and last regular commits |
| `author.json` | object | Per-author KPIs and employment lists |
| `team.json` | object | Team sums and hour grid |
| `company.json` | array | Per-company stats |
| `country.json` | object | Location, VPN, devices |
| `scope.json` | array | Conventional-commit scopes (features) |
| `type.json` | array | Conventional-commit types |
| `month.json` | object | Calendar by year-month |
| `week.json` | array | ISO-like week buckets |
| `tasks.json` | array | Tracker tasks |
| `taskCodes.json` | array | Task prefixes (departments) |
| `pr.json` | array | Pull requests |
| `release.json` | array | Release branches |
| `absence.json` | array | Long gaps between an author’s commits |
| `email.json` | array | Email identities over time |
| `server.json` | array | Git remote hosts (empty if no `server` on commits) |
| `service.json` | array | Consecutive hosting-service PR runs |
| `timestamp.json` | object | Always `{}` in the JSON report (deprecated dimension is stripped) |

`beautifulTaskNumbers` and `taskNumbersDate` are computed internally (pretty task ids; backlog dates) but are not written as separate JSON files. Their results appear on tasks (`createdBefore`, `totalDaysInBacklog`).

---

## `firstLastCommit.json`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `first` | object | Earliest regular commit | Commit with minimum `milliseconds` among non-system commits |
| `last` | object | Latest regular commit | Commit with maximum `milliseconds` |

Each value is a full commit object (same shape as `commits.json`).

---

## `author.json`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `list` | string[] | Author order | Active, then dismissed, then staff |
| `employment.active` | string[] | Currently working | Not staff, last commit within 32 days of the global last commit |
| `employment.dismissed` | string[] | Left | Not staff, last commit older than 32 days |
| `employment.staff` | string[] | Assistants / bots | See `isStaff` |
| `totalInfo` | array | Per-author rows | One object per author with regular commits |

### `totalInfo[]`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `author` | string | Name | Normalized author |
| `commits` | number | Regular commits | Count of non-system commits |
| `commitsByDayAndHour` | number[7][24] | Heatmap | ` [weekday][hour] ` commit counts; weekday Monday=`0` |
| `commitsByHour` | number[24] | Hour histogram | Sum of commits per hour across all days |
| `firstCommit` | number | First commit time | Min `milliseconds` |
| `firstCommitTimestamp` | string | First commit date | `timestamp` of the first commit |
| `lastCommit` | number | Last commit time | Max `milliseconds` |
| `lastCommitTimestamp` | string | Last commit date | `timestamp` of the last commit |
| `lastCommitTimezone` | string | Last timezone | `timezone` of the last commit |
| `lastCompany` | string | Latest company | `title` of the last company interval |
| `lastCountry` | string | Latest location | Last observed `country` |
| `totalDays` | number | Tenure in days | `getDaysBetween(firstCommit, lastCommit)` |
| `totalDaysWithCommits` | number | Days with commits | Unique workday timestamps + unique weekend timestamps |
| `totalWeekendsDaysWithCommits` | number | Weekend days with commits | Unique timestamps on non-work days (`workDays[day] === false`) |
| `totalDaysWithoutCommits` | number | Estimated idle workdays | Expected non-commit days from tenure minus days with commits. Uses `247` workdays/year: `floor(totalDays * (365-247)/247) - totalDaysWithCommits + 1`, floored at 0. Weekends, holidays, and vacation are treated as already excluded from the “expected work” side |
| `emails` | string[] | Emails used | Unique `commit.email` |
| `device` | string | Device | Last non-empty `commit.device` |
| `countries` | array \| null | Location history | After country totals: travel path with VPN hops removed. `null` if the author never changed location. Each item: `title`, `from` (ms), `fromTimestamp`, `fromTimezone` |
| `companies` | array | Company intervals | `{ title, from, to }` milliseconds for each company seen |
| `totalScopes` | number | Distinct scopes | Unique non-empty `scope` |
| `totalTasks` | number | Distinct tasks | Unique `task` ids |
| `totalTaskInDay` | number | Tasks per worked day | `totalTasks / totalDaysWithCommits` |
| `totalTaskInChanges` | number | Avg net lines per task | Weighted average of `added + changes - removed` per task |
| `totalTaskInCommits` | number | Avg commits per task | Weighted average of commits per task; if ≥ 20 distinct values, drop the 10% least frequent / extreme tail |
| `totalTaskInFiles` | number | Avg files per task | Weighted average of unique file ids per task, same extreme-value trim |
| `types` | object | Commits by type | Map type → count |
| `isStaff` | boolean | Assistant / bot | True if tenure `< 20` days, or worked-day share `< 15%`, or `< 10` days with commits, or name matches a `bot` token |
| `isDismissed` | boolean | Inactive | `lastCommit < lastGlobalCommit - 32 days` |
| `totalMoney` | number | Estimated payroll | `ceil(totalDays/30) * middleSalaryInMonth + totalMoneyInWeekend`. `0` if staff |
| `totalMoneyWorked` | number | Pay for days with commits | `totalDaysWithCommits * middleSalaryInDay`. `0` if staff |
| `totalMoneyLosses` | number | Pay for idle workdays | `totalDaysWithoutCommits * middleSalaryInDay`. `0` if staff |
| `totalMoneyInWeekend` | number | Weekend overtime premium | Weekend days with commits `* middleSalaryInDay * 2`. `0` if staff |
| `middleMessageLength` | number | Average message length | Weighted average of `commit.text.length` |
| `maxMessageLength` | number | Longest message | Max `commit.text.length` |

Staff rows keep activity fields but money fields are zeroed. Team `totalTaskInDay` skips staff and dismissed authors.

---

## `team.json`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `commits` | number | Team commits | Sum of author `commits` |
| `totalTaskInDay` | number | Team tasks/day | Sum of `totalTaskInDay` for authors who are neither staff nor dismissed |
| `totalWeekendsDaysWithCommits` | number | Weekend person-days | Sum of author weekend days |
| `totalDaysWithCommits` | number | Person-days with commits | Sum of author `totalDaysWithCommits` |
| `totalMoney` | number | Team payroll | Sum of author `totalMoney` |
| `totalMoneyLosses` | number | Team idle-day pay | Sum of author `totalMoneyLosses` |
| `totalMoneyWorked` | number | Team pay for commit days | Sum of author `totalMoneyWorked` |
| `totalMoneyInWeekend` | number | Team weekend premium | Sum of author `totalMoneyInWeekend` |
| `commitsByDayAndHour` | number[7][24] | Team heatmap | Sum of author heatmaps |
| `commitsByDay` | number[7] | Commits per weekday | Sum of heatmap hours for each weekday |

---

## `company.json`

Array of companies. Commits with empty `company` are skipped. Sorted by `totalTasks` descending.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `company` | string | Company name | From commit `company` |
| `from` | number | First commit | Min `milliseconds` |
| `to` | number | Last commit | Max `milliseconds` |
| `authors` | array | People | Per author: `author`, `totalDaysWorked` (unique days), `totalDaysInProject` (`getDaysBetween`), `totalTasks`, `taskCodes[]`, `firstCommit`, `lastCommit`. Sorted by `totalTasks` |
| `taskCodes` | array | Departments | Prefixes with `totalDaysWorked > 1`: `taskCode`, `totalDaysWorked`, `totalTasks` (unique task numbers), `totalAuthors`, `authors[]`, `firstCommit`, `lastCommit` |
| `totalTasks` | number | Unique tasks | Unique `task` ids |
| `totalTaskCodes` | number | Department count | `taskCodes.length` after the `> 1` day filter |
| `totalDays` | number | Contract length | `getDaysBetween(from, to)` |
| `totalDaysWorked` | number | Days with commits | Unique timestamps |
| `totalAuthors` | number | Headcount | `authors.length` |
| `isActive` | boolean | Still contracting | Last commit within 60 days of the global last commit |
| `linesInTask` | number | Lines per commit | Rounded weighted average of `added + changes + removed` per company commit (used as task granularity) |

---

## `country.json`

Built from author location history, not from raw commits.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `vpn` | object | Suspected VPN hops | Map country title → count of authors. A hop is VPN if the author left a location and returned to the previous timezone within one day |
| `devices` | object | Device counts | Map device → author count; empty device is `"unknown"` |
| `totalInfo` | array | People by last location | `{ country, employments: author[] }`, sorted by headcount |

Location itself comes from timezone, email TLD, and name heuristics (see `commits.json` `country`).

---

## `scope.json`

Conventional-commit scopes (UI: features). Only scopes with **more than 5 commits**. Sorted by `commits` descending. Empty string is the unlabeled scope.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `scope` | string | Feature name | Commit `scope` |
| `commits` | number | Commits | Count |
| `firstCommit` | number | First time | Min `milliseconds` |
| `lastCommit` | number | Last time | Max `milliseconds` |
| `totalDaysWorked` | number | Calendar days | Unique timestamps |
| `totalDaysWorkedByAuthor` | number | Person-days | Sum of unique days per author |
| `totalDays` | number | Span | `getDaysBetween(first, last)` |
| `totalTasks` | number | Tasks | Unique task ids |
| `totalAuthors` | number | Authors | Distinct authors |
| `tasks` | string[] | Task ids | Unique tasks |
| `types` | object | Commits by type | Map type → count |
| `companies` | object | Commits by company | Map company → count |
| `commitsByAuthor` | object | Commits per author | Map author → count |
| `tasksByAuthor` | object | Tasks per author | Map author → unique task count |
| `cost` | number | Estimated cost | `totalDaysWorkedByAuthor * middleSalaryInDay` |

---

## `type.json`

Only non-empty types. Sorted by `days` descending.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `type` | string | Work type | `feat`, `fix`, `refactor`, … |
| `commits` | number | Commits | Count |
| `days` | number | Calendar days | Unique timestamps |
| `tasks` | number | Tasks | Unique task ids (empty task still occupies a map slot in the aggregator) |
| `commitsByAuthors` | object | Commits per author | Map author → count. First commit of a type may store `true` instead of `1` |
| `daysByAuthors` | object | Days per author | Map author → map `YYYY-MM-DD` → count (`true` on the first day) |
| `daysByAuthorsTotal` | number | Person-days | Sum of per-author unique day counts |

---

## `month.json`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `maxCommitsInDay` | number | Peak day | Max commits on any single calendar day |
| `totalInfo` | array | Months | Sorted by `milliseconds` ascending |

### `totalInfo[]`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `id` | string | Month key | `` `${year}-${month}` `` (`month` is 0-based) |
| `month` | number | Month index | Commit `month` (0 = January) |
| `year` | number | Year | Commit `year` |
| `milliseconds` | number | First commit in month | `milliseconds` of the first commit that opened the bucket |
| `date` | string | Same instant as ISO | `new Date(milliseconds).toISOString()` |
| `days` | array | Days with commits | Only days that had at least one regular commit |
| `authors` | string[] | Authors | Unique authors (includes staff) |
| `totalTasksNumber` | number | Tasks | Unique task ids |
| `totalUsersNumber` | number | Core authors | Unique authors excluding staff |

### `days[]`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `commitsNumber` | number | Commits that day | Count |
| `dayInMonth` | number | Day of month | 1–31 |
| `timestamp` | string | Date | `YYYY-MM-DD` |
| `commitsNumberByType` | object | By type | Map type → count (empty type skipped) |
| `commitsNumberByAuthor` | object | By author | Map author → count |

---

## `week.json`

Array of weeks, newest first. Includes system commits for PR counts. `weekIndex` is the chronological index before reverse.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `week` | string | Week id | Commit `week` (`YYYY-Wn`) |
| `weekIndex` | number | Order | Index in chronological week list |
| `commits` | number | Regular commits | System commits do not increment this |
| `totalTasks` | number | Tasks | Unique task ids |
| `totalDays` | number | Days with commits | Unique timestamps |
| `totalDaysWithoutCommits` | number | Idle workdays (team) | Sum of per-author `max(0, workDaysNumber - daysWithCommits)` |
| `totalPR` | number | Pull requests | Unique `prId` |
| `types` | object | Commits by type | Map type → count |
| `added` | number | Added lines | Sum of commit `added` |
| `changes` | number | Rewritten lines | Sum of commit `changes` |
| `removed` | number | Removed lines | Sum of commit `removed` |
| `totalChanges` | number | All line changes | `added + changes + removed` |
| `authors` | object | Per-author week stats | Same metric object as the week, keyed by author |
| `tasksByAuthor` | object | Tasks per author | Map author → `totalTasks` |
| `totalDaysWithoutCommitsByAuthor` | object | Idle days per author | Map author → idle workdays that week |
| `totalAuthors` | number | Authors | Number of authors with activity that week |

Per-author idle days: `workDaysNumber` (default 5) minus unique commit days that week, not below 0.

---

## `tasks.json`

One row per unique `task` id. Sorted by `lastCommit` descending.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `task` | string | Tracker id | e.g. `TASK-123` |
| `taskCode` | string | Prefix | Letter part |
| `taskNumber` | number | Number | Numeric part |
| `commits` | array | Commit list | `{ milliseconds, author, description }` where description is the message with task/type/scope stripped, max ~150 chars |
| `description` | string | Combined text | Unique commit descriptions joined by `", "` |
| `firstAuthor` | string | First author | Author of the first commit for the task |
| `authors` | string[] | Authors | Unique authors |
| `totalAuthors` | number | Author count | `authors.length` |
| `scope` | string[] | Scopes | Unique scopes |
| `types` | string[] | Types | Unique types |
| `firstCommit` | number | First commit | First stored millisecond |
| `lastCommit` | number | Last commit | Last stored millisecond |
| `totalDays` | number | Calendar span | `getDaysFromTo(first, last)` (Friday→Monday counts as several calendar days) |
| `totalDaysWorked` | number | Days with commits | Unique timestamps |
| `totalDaysInBacklog` | number | Days before first commit | Starts at `1`. If a higher task number in the same prefix was first seen later, the lower number’s create time is pulled back to that later first-seen time; backlog days = `getDaysFromTo(createdBefore, firstCommit)` with a 1-day minimum |
| `milliseconds` | number[] | Commit times | Unique commit milliseconds |
| `prIds` | number[] | Linked PRs | Internal `prId`s attached during PR totals |
| `releaseIds` | string[] | Linked releases | Release branch names attached during release totals |
| `createdBefore` | number | Estimated create time | First-seen time of a higher task number in the same prefix, else `firstCommit` |

Time-to-market (used in the UI, not stored as its own JSON file) is backlog + work + review + release, plus later-PR improvements.

---

## `taskCodes.json`

Task prefixes with **more than 3 commits**. Sorted by `totalDays` descending. UI treats a prefix as a department.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `taskCode` | string | Prefix | e.g. `TASK` |
| `tasks` | number | Unique task numbers | Unique `taskNumber` |
| `from` | number | First commit | Min `milliseconds` |
| `to` | number | Last commit | Max `milliseconds` |
| `authors` | array | People | `author`, `totalDays`, `totalDaysInProject`, `totalTasks`, `firstCommit`, `lastCommit`. Ordered like `author.list` |
| `months` | array | Department size forecast | See below. Empty if 3 or fewer usable months |
| `totalDays` | number | Span | `getDaysBetween(from, to)` |
| `totalDaysWorked` | number | Days with commits | Unique timestamps |
| `totalAuthors` | number | Headcount | `authors.length` |
| `isActive` | boolean | Still active | Last commit within 60 days of the global last commit |
| `linesInTask` | number | Lines per commit | Rounded weighted average of `added + changes + removed` |

### `months[]` (department size)

Tracker ids are sequential. For each month after the first:

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `month` | number | Month index | 0-based |
| `year` | number | Year | Calendar year |
| `newTaskInMonth` | number | New ids | `maxId(this month) - maxId(previous month)` after aligning `min = prev.max + 1` |
| `tasksFixedThisGroup` | number | Tasks seen this month | Unique task numbers committed this month |
| `tasksInBacklog` | number | Later-fixed ids | Count of ids in `[min, max)` that appear in the prefix’s all-time task set |
| `tasksForThisGroup` | number | Group volume | `tasksInBacklog + tasksFixedThisGroup` |
| `tasksPerUser` | number | Throughput | `ceil(tasksForThisGroup / programmistInThisGroup)` |
| `programmistInThisGroup` | number | Visible developers | Authors this month excluding staff |
| `allProgrammistInDepartment` | number | Estimated developers | `ceil(newTaskInMonth / tasksPerUser)` |
| `allUsersInDepartment` | number | Estimated department | Developers plus managers: one extra person per 5, 4, and 7 developers when the developer count is at least half that limit and at least 3 |
| `allMiddleUsersInDepartment` | number | Smoothed headcount | Floor of the 3-month moving average of `allUsersInDepartment` |

Months are dropped when `newTaskInMonth < 10`, `tasksFixedThisGroup < 4`, or no non-staff authors. Spikes where new tasks exceed 4× the previous month are removed. The last remaining month is dropped after smoothing. Result is newest-first.

---

## `pr.json`

One row per system commit with `prId`. Sorted by `dateMerge` descending.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `prId` | number | Internal id | Parse-time counter |
| `prExternalId` | string | Host PR number | GitHub/Bitbucket number |
| `branch` | string | Source branch | From the merge message |
| `description` | string | Title | Cleared commit message, or branch if empty |
| `dateMerge` | number | Merge time | PR commit `milliseconds` |
| `dateMergeFull` | string | Merge date string | PR commit `date` |
| `dateCreate` | number | Last work before merge | Task’s last commit if it is before merge; else the last task commit before merge. Defaults to merge time if the task is missing |
| `dateMergeYear` | number | Merge year | Commit `year` |
| `daysInReview` | number | Review wait | `getDaysFromTo(dateCreate, dateMerge, 1)` — time after the last commit until merge |
| `daysWorkOnTask` | number | Work before this PR | From previous PR merge (or task first commit) to `dateCreate` |
| `author` | string | Merged by | PR commit author |
| `task` | string | Task id | Parsed from branch/description |
| `taskCode` | string | Task prefix | From `task` |
| `company` | string | Company | Merger’s company |
| `types` | string[] | Task types | Copied from the linked task |
| `scope` | string[] | Task scopes | Copied from the linked task |
| `daysAwaitRelease` | number \| omitted | Wait until release | Set when a release claims this PR: `getDaysFromTo(dateMerge, release.dateMerge)` |

---

## `release.json`

A release is a branch whose name contains `release`. Created from GitHub PRs into that branch, or from Bitbucket `Automatic merge from release/...`. Sorted newest first.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `title` | string | Version | Text after `release`, punctuation stripped, digits/letters split with `-` |
| `dateCreate` | number | Release start | First commit that opened the release bucket |
| `dateMerge` | number | Release end | Latest auto-merge / PR time for that branch |
| `from` | object | Start date parts | `{ month, dayInMonth, year }` (`month` 0-based) |
| `to` | object | End date parts | `{ month, dayInMonth, year, timestamp }` |
| `delayInDays` | number | Stabilization | `getDaysFromTo(dateCreate, dateMerge) - 1` if span `> 1`, else previous delay |
| `daysAwaitNextRelease` | number | Gap to next release | For the previous release: `getDaysFromTo(prev.dateMerge, next.dateCreate)`. Last release stays `0` |
| `prIds` | number[] | PRs in the release | GitHub: PRs whose `toBranch` is the release branch. Bitbucket: PRs seen since the previous auto-merge |
| `totalPR` | number | PR count | `prIds.length` |

---

## `absence.json`

Long gaps between consecutive regular commits of the same author. Staff authors are removed. Sorted by gap end descending.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `author` | string | Person | Commit author |
| `duration` | number | Gap length in days | `((to - from) / ONE_DAY) - 2`, rounded. Subtract 10 more if the return commit is 1–11 January; subtract 4 more if 1–11 June. Recorded only if duration `> 7` |
| `from` | object | Gap start | Day after the previous commit: `milliseconds`, `year` (UTC), `month` (0-based), `day`, `timestamp` (previous commit’s work date) |
| `to` | object | Gap end | Day before the next commit: same date parts; `timestamp` is the return commit’s date |

Used as a vacation / transfer calendar: people usually do not commit while away.

---

## `email.json`

One row per distinct email. Sorted by author order, then email type.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `author` | string | Owner | Author on first sight of this email |
| `email` | string | Address | Commit email |
| `from` | number | First use | First commit `milliseconds` |
| `to` | number | Last use | Last commit `milliseconds` |
| `company` | string | Company | Company inferred for that author/email |
| `type` | number | EmailType | Same codes as `commits.json` `emailType` |

People change accounts; the same author can have several rows.

---

## `server.json`

Git remote URLs found on commits (`commit.server`). Grouped by registrable domain. Empty array when no remotes appear in the log.

### Group

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `domain` | string | Host group | Last two labels of hostname, or `"local"` |
| `from` | number | First seen | Min child `from` |
| `to` | number \| string | Last seen | Max child `to` (child `to` is a date string after the first update) |
| `children` | array | Distinct URLs | One entry per full `commit.server` |

### Child

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `url` | string | Full remote | `commit.server` |
| `commits` | number | Mentions | Count of commits with this URL |
| `port` | string | Port | Parsed from host |
| `domain` | string | Domain | Same rule as the group |
| `protocol` | string | Protocol | Uppercased scheme without `:` |
| `hostname` | string | Host | Parsed hostname |
| `from` | number | First seen | First commit `milliseconds` |
| `to` | number \| string | Last seen | Starts as milliseconds; later updates store `timestamp` |

---

## `service.json`

Runs of consecutive GitHub or Bitbucket PR commits. Merge, auto-merge, and GitLab PR types are ignored. A run is kept only if `from !== to` and `commits > 10`.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `type` | string | Hosting style | `PR_GITHUB` or `PR_BITBUCKET` |
| `commits` | number | PRs in the run | Consecutive commits of that type |
| `from` | string | Start date | First commit `timestamp` |
| `to` | string | End date | Last commit `timestamp` |

Different hosts write merge messages differently (`Merge pull request #…` vs `Pull request #…`), so a change of `type` marks a likely host migration.

---

## `timestamp.json`

Always `{}`. The timestamp aggregator still runs in memory (scoring uses per-author daily peaks), but the JSON modifier writes an empty object.

---

## Shared calculation notes

- **Staff** (`isStaff`): short tenure, rare commits, or bot-like name. Excluded from many money and speed totals.
- **Dismissed**: no commit in the last 32 days of the log (authors) or 60 days (company / task code `isActive`).
- **Money** is an estimate from average salary, not payroll records. Weekend work uses a ×2 day rate.
- **Person-day**: one author, one calendar day, at least one commit. Two authors on the same day count as two person-days.
- **Country** is a guess from timezone, TLD, and name patterns; error of hundreds of kilometres is expected.
- **Department size** extrapolates from sequential tracker ids and is noisy on small projects or short windows.
