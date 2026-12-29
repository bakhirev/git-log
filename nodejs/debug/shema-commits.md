# Schema: `commits.json`

Parsed git-log dump. The file is an **array** of commit objects produced from:

```text
git --no-pager log --raw --numstat --oneline --all --reverse --date=iso-strict --pretty=format:"%ad>%aN>%aE>%s"
```

Each dump line is either a commit header (`date>author>email>subject`), a `--raw` file line (starts with `:`), or a `--numstat` line (tab-separated added/removed/path). Header fields are split on `>` for the first three parts; the subject is the remainder so `>` inside the message is kept. If the date is invalid, the previous header’s date is reused.

Two shapes exist:

- **Regular commit** — no `commitType`. Has line totals `added` / `removed` / `changes`.
- **System commit** (merge / PR / auto-merge) — has `commitType` and PR/branch fields. Line totals are omitted.

`fileChanges` is attached when the next header is seen (and after the last line).

---

## Shared header fields

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `date` | string | Original author date from git | First header field, ISO-strict (`%ad`), e.g. `"2021-02-09T16:08:15+03:00"` |
| `day` | number | Weekday | `Date.getDay() - 1`; Sunday becomes `6`. Monday=`0` … Sunday=`6` |
| `dayInMonth` | number | Day of month | `Date.getDate()` (1–31) |
| `hours` | number | Hour of day | `Date.getHours()` (0–23), local to the runtime timezone |
| `minutes` | number | Minute of hour | `Date.getMinutes()` (0–59) |
| `month` | number | Month index | `Date.getMonth()`; **0 = January**, 11 = December |
| `year` | number | Calendar year | `Date.getUTCFullYear()` |
| `week` | string | Week id | Custom week from year/month/day/weekday, formatted `YYYY-Wn` (e.g. `"2021-W7"`). Not a strict ISO week |
| `timezone` | string | UTC offset | Characters 19–25 of `date` (`substring(19, 25)`), e.g. `"+03:00"` |
| `timestamp` | string | Calendar date | First 10 characters of `date` (`YYYY-MM-DD`) |
| `milliseconds` | number | Unix time | `Date.getTime()` of the parsed author date |
| `author` | string | Display name | Git `%aN`, then alias merge: first-seen spelling wins for the same normalized name or email. Dots/underscores/hyphens become spaces; camelCase is split |
| `email` | string | Author email | Original git `%aE` (`parts[2]`), not the aliased email |
| `emailType` | number | Email class | See [EmailType](#emailtype) |
| `message` | string | Full subject | Header remainder after `date>author>email>`. For Bitbucket PRs this is replaced by the description after `Pull request #N:` |
| `company` | string | Employer / org | `[TAG]` in the author name, else second-level domain when `emailType` is `COMPANY` or `ACCOUNT`. Empty for `dev` / `local` / `prod` and extra subdomains |
| `country` | string | Possible location | Timezone table, then email TLD, then name/suffix heuristics. May be a single country (`"France"`) or a zone title (`"Russia or Belarus or Turkey"`) |
| `device` | string | Device hint | `"MacBook"` if the email matches `MACBOOK`, `-AIR`, or `-IMAC`; otherwise `""` |
| `text` | string | Message body | For regular commits: text after the first `:` if the colon index `> 1`, else the full message. Empty on system commits |
| `type` | string | Conventional type | Parsed from `type(scope):` after stripping the task id; else first match in the popular-type list. Aliases: `add`→`feat`; `remove`/`delete`/`update`/`improve`/`optimize`/`rename`/`code style`→`refactor`; `eslint`→`style`. First word only |
| `scope` | string | Conventional scope | Content of `(scope)`, or leftover text before `:` after the type. Empty if none |
| `task` | string | Tracker id | First match of `ABC-123`, `ABC_123`, `#123`, `gh-123` / `GH-123` in the message (or PR branch/description). Empty string if none |
| `taskNumber` | number \| string | Numeric part of `task` | Digits only, parsed as int when possible |
| `taskCode` | string | Letter prefix of `task` | Non-letters stripped, e.g. `TASK-123` → `"TASK"` |
| `fileChanges` | array | Files touched | One object per `--raw` / `--numstat` pair. See [fileChanges](#filechanges) |

### EmailType

| Value | Name | Rule |
| --- | --- | --- |
| `1` | MAIL | Public mailbox domain (gmail, yandex, outlook, qq, …) |
| `2` | COMPANY | `login@domain.tld` (exactly two domain parts) |
| `3` | ACCOUNT | Domain with more than two parts (subdomain account) |
| `4` | GITHUB | Server matches `github` or `gitlab` |
| `5` | NETWORK | Email looks like an IP, `.local`, or `localhost` |
| `6` | DEVICE | MacBook-like token in the email |
| `7` | UNKNOWN | None of the above |

Classification order: MAIL → DEVICE → NETWORK → GITHUB → ACCOUNT → COMPANY → UNKNOWN.

---

## Regular commit extra fields

Present when the subject is **not** a merge/PR/auto-merge line.

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `added` | number | Net added lines in the commit | Sum of `fileChanges[].addedLines` |
| `removed` | number | Net removed lines | Sum of `fileChanges[].removedLines` |
| `changes` | number | Rewritten (overlapping) lines | Sum of `fileChanges[].changedLines` |

Git `--numstat` reports raw added and removed counts. Assayo rewrites them:

- if added `>` removed: `changedLines = removed`, `addedLines = added - removed`, `removedLines = 0`
- if removed `>` added: `changedLines = added`, `removedLines = removed - added`, `addedLines = 0`
- if equal: `changedLines = added`, both added and removed become `0`

So `added` / `removed` / `changes` are net add, net delete, and rewrite, not raw git counts.

---

## System commit extra fields

Present when the subject matches one of:

| Prefix / pattern | `commitType` |
| --- | --- |
| `Merge pull request #` | `PR_GITHUB` |
| `Pull request #` | `PR_BITBUCKET` |
| `Automatic merge from` | `AUTO_MERGE` |
| `Merge commit ` / `Merge remote-tracking branch` / `Merge branch ` | `MERGE` |
| GitLab PR | `PR_GITLAB` (detector is currently hardcoded off) |

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `commitType` | string | System event kind | One of `PR_GITHUB`, `PR_BITBUCKET`, `PR_GITLAB`, `MERGE`, `AUTO_MERGE` |
| `prId` | number \| string | Internal PR id | Per-parse counter starting at `1` for GitHub/Bitbucket. GitLab would use `#taskNumber-random`. Empty string if not a PR |
| `prExternalId` | string | Host PR number | GitHub: number after `#`. Bitbucket: digits after `Pull request #`. Empty otherwise |
| `repository` | string | Source repo | GitHub `in <repo>` fragment; else `""` |
| `branch` | string | Source branch | GitHub `from <branch>`; auto-merge source; GitLab source. Empty for Bitbucket |
| `toBranch` | string | Target branch | GitHub `to` / `into`; auto-merge destination. Empty if missing |
| `server` | string \| undefined | Remote URL | Set for GitLab-style `of <url>` merges when that parser runs |

On system commits, `task` / `type` / `scope` are parsed from the branch (GitHub) or Bitbucket description. `text` stays `""`. `added` / `removed` / `changes` are absent.

---

## `fileChanges[]`

| Field | Type | Meaning | How it is calculated |
| --- | --- | --- | --- |
| `id` | string | Case-insensitive path id | Lowercased path (old path on rename) |
| `path` | string | Current path with original case | New path after rename, else the file path. Quoted octal paths have quotes stripped |
| `newId` | string \| omitted | New id after rename | Lowercased new path when git reports `{old => new}` and the ids differ. Often omitted in the dump if undefined |
| `action` | string | Git file action | Last character of the `--raw` status: `A` add, `M` modify, `D` delete, `R` rename, `C` copy, `T` type change, `U` unmerged |
| `addedLines` | number | Net added lines in this file | Rewritten `--numstat` added count (see above) |
| `removedLines` | number | Net removed lines | Rewritten `--numstat` removed count |
| `changedLines` | number | Rewritten lines | Overlap of raw added and removed |

Binary files typically have `0` line counts.

---

## Notes

- Commits in this dump keep parse order (the report pipeline sorts a copy by `milliseconds` before aggregation).
- Author `GitHub` is still present in `commits.json`; later aggregators skip that author.
- `yearOfBirth` and `githubLogin` are computed from email internally but are **not** copied onto the commit object.
