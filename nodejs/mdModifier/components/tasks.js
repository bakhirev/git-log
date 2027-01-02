const { template, getItems, formatDate, formatDateTime } = require('../formatter');

const TEXT = `
          {task} [{types}] [{scope}] - {description}.
          Has commits by: {authors} (from {firstCommit} to {lastCommit}).
          Pull requests ids: {prIds}. Release ids: {releaseIds}.
          Days: in backlog ({totalDaysInBacklog}), in worked ({totalDaysWorked}).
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
