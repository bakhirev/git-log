const { template, getListWithCount, getItems } = require('../formatter');

const TEXT = `
          Week {week} had {commits} commits, {totalTasks} tasks, {totalAuthors} authors and
          {totalPR} pull requests over {totalDays} days with commits ({totalDaysWithoutCommits}
          without commits). Changes: {totalChanges} (added {added}, changed {changes}, removed
          {removed}). Types: {types}. Authors: {authors}.`;

function modifyWeek(data) {
  return getItems(data).map((item) => {
    const authors = template(
      Object.entries(item.authors || {}).map(([author, info]) => ({
        author,
        ...info,
      })),
    ).string(`{author}: {commits} commits, {totalTasks} tasks, {totalDays} days`);

    return template({
      ...item,
      authors,
    })
      .formatter({
        types: getListWithCount,
      })
      .string(TEXT);
  }).join('\n');
}

module.exports = modifyWeek;
