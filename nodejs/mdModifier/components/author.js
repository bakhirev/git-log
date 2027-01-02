const { getListWithCount, template, formatDate, getItems } = require('../formatter');

const SUMMARY = `
          Information about employees
          {br}{br}
          For some metrics in parentheses after the value write the position of this employee relative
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

function getScoring(author, allStatistic) {
  const total = allStatistic.scoring.total;
  const byAuthor = allStatistic.scoring.totalInfoByName[author];
  return (key, formatter) => (value) => {
    const newValue = formatter ? formatter(value) : value;
    return byAuthor[key]
      ? `${newValue} (${byAuthor[key]}/${total[key]})`
      : newValue;
  };
}

function getShortNumber(value) {
  return value ? Number(value).toFixed(1) : value;
}

function getUserDescription(list, isAddMoney, allStatistic) {
  return getItems(list).map((item, index) => {
    const countries = template(item.countries || [])
      .string(`{title} (from {fromTimestamp}, timezone {fromTimezone})`);

    const scoring = getScoring(item.author, allStatistic);
    const companies = template(item.companies || [])
      .formatter({
        from: formatDate,
        to: formatDate,
      })
      .string(`{title} (from {from} to {to})`);

    return template({
      ...item,
      countries,
      companies,
      index: index + 1,
    })
      .formatter({
        types: getListWithCount,
        commits: scoring('commits'),
        totalTasks: scoring('totalTasks'),
        totalDays: scoring('totalDays'),
        totalDaysWithCommits: scoring('totalDaysWithCommits'),
        totalDaysWithoutCommits: scoring('totalDaysWithoutCommits'),
        totalTaskInCommits: scoring('totalTaskInCommits', getShortNumber),
        totalTaskInDay: scoring('totalTaskInDay', getShortNumber),
        totalTaskInFiles: scoring('totalTaskInFiles', getShortNumber),
        totalTaskInChanges: scoring('totalTaskInChanges', getShortNumber),
        totalMoney: scoring('totalMoney', Math.ceil),
        totalMoneyInWeekend: scoring('totalMoneyInWeekend', Math.ceil),
        totalMoneyLosses: scoring('totalMoneyLosses', Math.ceil),
        totalMoneyWorked: scoring('totalMoneyWorked', Math.ceil),
      })
      .string(ABOUT_AUTHOR + (isAddMoney ? ABOUT_MONEY : ''));
  }).join('\n');
}

function modify(data, allStatistic) {
  const active = getUserDescription(
    data.totalInfo.filter((user) => !user.isStaff && !user.isDismissed), true, allStatistic,
  );
  const dismissed = getUserDescription(
    data.totalInfo.filter((user) => !user.isStaff && user.isDismissed), true, allStatistic,
  );
  const staff = getUserDescription(
    data.totalInfo.filter((user) => user.isStaff), false, allStatistic,
  );

  return template({
    active,
    dismissed,
    staff,
  }).string(SUMMARY);
}

module.exports = modify;
