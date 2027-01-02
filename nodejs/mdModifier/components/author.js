const { getListWithCount, template, formatDate, getItems } = require('../formatter');

const SUMMARY = `
          # Information about employees
          {br}
          {br}For some metrics, the number in parentheses after the value is this employee's rank
          among employees who made commits to this repository.
          Two employees can share the same rank if the values match.
          Therefore, the total number of ranks may be less than the number of employees.
          Format: Value (Rank/Total ranks). Rank 1 is first place for that metric. Example: 25 (2/10) commits.
          {br}
          {br}Employees currently active in this repository:
          {br}{active}{br}
          {br}Employees who previously worked in this repository:
          {br}{dismissed}{br}
          {br}Employees who make occasional commits and are not part of the core team:
          {br}{staff}{br}`;

const ABOUT_AUTHOR = `
          {index}) {author} made {commits} commits (from {firstCommitTimestamp} to {lastCommitTimestamp},
          {totalDays} days on this project, {totalDaysWithCommits} days with commits, {totalDaysWithoutCommits}
          estimated workdays without commits) with the following types: {types}. Total tasks {totalTasks}. 
          The commits mentioned the following email addresses: {emails}.
          Their location, judging by the time zone and email: {countries}.
          Their companies, judging by the email: {companies}.
          Within a single task, an employee makes an average of {totalTaskInCommits} commits,
          changes {totalTaskInFiles} files and {totalTaskInChanges} lines, and completes {totalTaskInDay} tasks per day with commits.`;

const ABOUT_MONEY = `
          Based on the number of days, the total amount spent on their salary was {totalMoney}$.
          Among them, payment for work on a day off {totalMoneyInWeekend}$, payment for estimated
          workdays without commits {totalMoneyLosses}$, with commits {totalMoneyWorked}$.`;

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
