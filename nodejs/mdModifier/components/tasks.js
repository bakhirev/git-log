const { template, getItems, formatDate, formatDateTime } = require('../formatter');

const TEXT = `
          {task} [{types}] [{scope}] - {description}.
          Has commits by: {authors} (from {firstCommit} to {lastCommit}).
          Pull requests ids: {prIds}. Release ids: {releaseIds}.
          Days: in backlog ({totalDaysInBacklog}), in worked ({totalDaysWorked}).
          Commits: {commits}.`;

function modify(data) {
  return getItems(data)
    .map((item) => {
      const commits = template(item.commits || [])
        .formatter({
          milliseconds: formatDateTime,
        })
        .suffix(', ')
        .string(`{milliseconds} {author};`);

      return template({
        ...item,
        commits,
        authors: Array.from(item.authors),
      })
        .formatter({
          firstCommit: formatDate,
          lastCommit: formatDate,
        })
        .string(TEXT);
    })
    .join('\n');
}

module.exports = modify;
