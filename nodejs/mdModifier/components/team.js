const { template } = require('../formatter');

const TEXT = `
          # Common information about project
          {br}
          {br}This repository contains {commits} commits. They were made between {from} and {to}
          ({totalDaysWithCommits} days with commits, including {totalWeekendsDaysWithCommits} weekends).
          On average, {totalTaskInDay} tasks are worked on per day.
          Number of commits by day (from Monday to Sunday): {commitsByDay}.
          If a person consistently made commits to this repository, then we assume that they
          worked on a permanent basis and received a fixed salary (and the payment on weekends was x2).
          If we take the average salary in this industry to be $3000, then taking into account the number
          of people and their schedule, we can estimate: the cost of the entire project (\${totalMoney}),
          payment for weekend work (\${totalMoneyInWeekend}), and the cost of estimated workdays without commits
          (\${totalMoneyLosses}).`;

function modify(statistic, allStatistic) {
  const getShortNumber = (value) => Number(value || 0).toFixed(1);

  return template({
    ...statistic,
    from: allStatistic.firstLastCommit.first.timestamp,
    to: allStatistic.firstLastCommit.last.timestamp,
  })
    .formatter({
      totalMoney: Math.ceil,
      totalMoneyInWeekend: Math.ceil,
      totalMoneyLosses: Math.ceil,
      totalMoneyWorked: Math.ceil,
      totalTaskInDay: getShortNumber,
    })
    .string(TEXT);
}

module.exports = modify;
