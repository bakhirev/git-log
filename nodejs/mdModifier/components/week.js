const { template, getListWithCount, getItems } = require('../formatter');

const TEXT = `
          Week {week} had {commits} commits, {totalTasks} tasks, {totalAuthors} authors and
          {totalPR} pull requests over {totalDays} days with commits ({totalDaysWithoutCommits}
          without commits). Changes: {totalChanges} (added {added}, changed {changes}, removed
          {removed}). Types: {types}. Authors: {authors}.`;

function modify(data) {
  return template(getItems(data))
    .formatter({
      types: getListWithCount,
      authors: (authors) => template(
        Object.entries(authors || {}).map(([author, info]) => ({
          author,
          ...info,
        })),
      ).string(`{author}: {commits} commits, {totalTasks} tasks, {totalDays} days`),
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
