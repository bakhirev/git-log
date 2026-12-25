const { getTextBlock, getList } = require('../formatter');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function modifyTeam(team) {
  if (!team || typeof team !== 'object') {
    return '';
  }

  const commitsByDay = (team.commitsByDay || []).map((commits, index) => ({
    day: DAYS[index] || `day ${index}`,
    commits,
  }));

  return getTextBlock({
    commits: team.commits,
    'tasks in day': team.totalTaskInDay,
    'days with commits': team.totalDaysWithCommits,
    'weekend days with commits': team.totalWeekendsDaysWithCommits,
    'total money': team.totalMoney,
    '  worked': team.totalMoneyWorked,
    '  losses': team.totalMoneyLosses,
    '  weekend': team.totalMoneyInWeekend,
    'commits by day': getList(
      commitsByDay,
      (item) => `${item.day}: ${item.commits}`,
    ),
  });
}

module.exports = modifyTeam;
