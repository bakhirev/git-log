const { getListWithCount, template, formatDate, getItems } = require('../formatter');

const SUMMARY = `
          # Information about employees
          {br}
          {br}For some metrics in parentheses after the value write the position of this employee relative
          to other employees who made commits to this repository is indicated in parentheses.
          Two employees can take the same position if the values matches.
          Therefore, the total number of positions may be less than the number of employees.
          Format: Value (Position/All position). Example: 25 (2/10) commits.
          {br}
          {br}The employees who are working in this repository at the time the log is taken:
          {br}{active}{br}
          {br}The employees who worked in this repository some time ago:
          {br}{dismissed}{br}
          {br}The employees who make occasional commits but are not part of the core team:
          {br}{staff}{br}`;

const ABOUT_AUTHOR = `
          {index}) {author} send {commits} commits (from {firstCommitTimestamp} to {lastCommitTimestamp},
          {totalDays} days on this project, {totalDaysWithCommits} days with commits, {totalDaysWithoutCommits}
          without commits) with the following types: {types}. Total tasks {totalTasks}. 
          The commits mentioned the following email addresses: {emails}.
          His location, judging by the time zone and email: {countries}.
          His companies, judging by the email: {companies}.
          Within a single task, an employee makes an average of {totalTaskInCommits} comments,
          within {totalTaskInDay} days, change {totalTaskInFiles} files and {totalTaskInChanges} lines.`;

const ABOUT_MONEY = `
          Based on the number of days, the total amount spent on his salary was {totalMoney}$.
          Among them, payment for work on a day off {totalMoneyInWeekend}$, payment for days when
          there were no commits {totalMoneyLosses}$, with commits {totalMoneyWorked}$.`;

function withRank(allStatistic, key, format) {
  return (value, item) => {
    const total = allStatistic.scoring.total;
    const byAuthor = allStatistic.scoring.totalInfoByName[item.author];
    const newValue = format ? format(value) : value;
    return byAuthor[key]
      ? `${newValue} (${byAuthor[key]}/${total[key]})`
      : newValue;
  };
}

function getShortNumber(value) {
  return value ? Number(value).toFixed(1) : value;
}

function getUserDescription(list, isAddMoney, allStatistic) {
  const items = getItems(list).map((item, index) => ({
    ...item,
    index: index + 1,
  }));

  return template(items)
    .formatter({
      types: getListWithCount,
      countries: (countries) => template(countries || [])
        .string(`{title} (from {fromTimestamp}, timezone {fromTimezone})`),
      companies: (companies) => template(companies || [])
        .formatter({
          from: formatDate,
          to: formatDate,
        })
        .string(`{title} (from {from} to {to})`),
      commits: withRank(allStatistic, 'commits'),
      totalTasks: withRank(allStatistic, 'totalTasks'),
      totalDays: withRank(allStatistic, 'totalDays'),
      totalDaysWithCommits: withRank(allStatistic, 'totalDaysWithCommits'),
      totalDaysWithoutCommits: withRank(allStatistic, 'totalDaysWithoutCommits'),
      totalTaskInCommits: withRank(allStatistic, 'totalTaskInCommits', getShortNumber),
      totalTaskInDay: withRank(allStatistic, 'totalTaskInDay', getShortNumber),
      totalTaskInFiles: withRank(allStatistic, 'totalTaskInFiles', getShortNumber),
      totalTaskInChanges: withRank(allStatistic, 'totalTaskInChanges', getShortNumber),
      totalMoney: withRank(allStatistic, 'totalMoney', Math.ceil),
      totalMoneyInWeekend: withRank(allStatistic, 'totalMoneyInWeekend', Math.ceil),
      totalMoneyLosses: withRank(allStatistic, 'totalMoneyLosses', Math.ceil),
      totalMoneyWorked: withRank(allStatistic, 'totalMoneyWorked', Math.ceil),
    })
    .suffix()
    .string(ABOUT_AUTHOR + (isAddMoney ? ABOUT_MONEY : ''));
}

function modify(data, allStatistic) {
  const users = data.totalInfo;
  return template({
    active: getUserDescription(
      users.filter((user) => !user.isStaff && !user.isDismissed), true, allStatistic,
    ),
    dismissed: getUserDescription(
      users.filter((user) => !user.isStaff && user.isDismissed), true, allStatistic,
    ),
    staff: getUserDescription(
      users.filter((user) => user.isStaff), false, allStatistic,
    ),
  }).string(SUMMARY);
}

module.exports = modify;
