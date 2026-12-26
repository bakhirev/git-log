const { template } = require('../formatter');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TEXT = `
          The team sent {commits} commits over {totalDaysWithCommits} days with commits
          ({totalWeekendsDaysWithCommits} weekend days with commits), averaging {totalTaskInDay}
          tasks per day. Commits by weekday: {commitsByDay}.`;

const ABOUT_MONEY = `
          Based on the number of days, the total amount spent on salary was {totalMoney}$.
          Among them, payment for work on a day off {totalMoneyInWeekend}$, payment for days when
          there were no commits {totalMoneyLosses}$, with commits {totalMoneyWorked}$.`;

function modifyTeam(data) {
  if (!data || typeof data !== 'object') {
    return '';
  }

  const commitsByDay = (data.commitsByDay || [])
    .map((commits, index) => `${DAYS[index] || `day ${index}`} (${commits})`)
    .join(', ');

  return template({
    ...data,
    commitsByDay,
    totalTaskInDay: Number(data.totalTaskInDay || 0).toFixed(2),
  })
    .formatter({
      totalMoney: Math.ceil,
      totalMoneyInWeekend: Math.ceil,
      totalMoneyLosses: Math.ceil,
      totalMoneyWorked: Math.ceil,
    })
    .string(TEXT + ABOUT_MONEY);
}

module.exports = modifyTeam;
