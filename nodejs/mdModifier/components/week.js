const { getTextBlock, getList, getListWithCount, getItems } = require('../formatter');

function modifyWeek(week) {
  return getItems(week).map((item) => getTextBlock({
    week: item.week,
    commits: item.commits,
    tasks: item.totalTasks,
    authors: item.totalAuthors,
    pr: item.totalPR,
    'days with commits': item.totalDays,
    '  without commits': item.totalDaysWithoutCommits,
    changes: `${item.totalChanges} (added ${item.added}, changed ${item.changes}, removed ${item.removed})`,
    types: getListWithCount(item.types || {}),
    'authors list': getList(
      Object.entries(item.authors || {}),
      ([name, info]) => `${name}: ${info.commits} commits, ${info.totalTasks} tasks, ${info.totalDays} days`,
    ),
  })).join('\n\n');
}

module.exports = modifyWeek;
