const { getTextBlock, getList, getListWithCount, formatMonth, getItems } = require('../formatter');

function modifyMonth(month) {
  const items = getItems(month);
  const blocks = items.map((item) => getTextBlock({
    month: formatMonth(item.year, item.month) || item.id,
    tasks: item.totalTasksNumber,
    users: item.totalUsersNumber,
    authors: item.authors,
    days: getList(
      item.days,
      (day) => `${day.timestamp}: ${day.commitsNumber} commits (${getListWithCount(day.commitsNumberByAuthor || {})})`,
    ),
  }));

  if (month && month.maxCommitsInDay) {
    blocks.unshift(getTextBlock({
      'max commits in day': month.maxCommitsInDay,
    }));
  }

  return blocks.join('\n\n');
}

module.exports = modifyMonth;
