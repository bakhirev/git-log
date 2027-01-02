const { template, getItems, formatDate, formatDateTime } = require('../formatter');

const TEXT = `
          {task} [{types}] [{scope}] - {description}.
          Has commits by: {authors} (from {firstCommit} to {lastCommit}).
          Pull request IDs: {prIds}. Release IDs: {releaseIds}.
          Days: in backlog ({totalDaysInBacklog}), with commits ({totalDaysWorked}).
          Commits: {commits}.`;

function modify(data) {
  return template(getItems(data))
    .formatter({
      firstCommit: formatDate,
      lastCommit: formatDate,
      authors: (authors) => Array.from(authors || []).join(', '),
      commits: (commits) => template(commits || [])
        .formatter({
          milliseconds: formatDateTime,
        })
        .suffix(', ')
        .string(`{milliseconds} {author};`),
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
