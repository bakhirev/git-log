const { getTextBlock, getList, formatDate, getItems } = require('../formatter');

function modifyBeautifulTaskNumbers(beautifulTaskNumbers) {
  if (!beautifulTaskNumbers) {
    return '';
  }

  if (Array.isArray(beautifulTaskNumbers) || Array.isArray(beautifulTaskNumbers.totalInfo)) {
    return getItems(beautifulTaskNumbers).map((item) => getTextBlock({
      author: item.author,
      task: item.task,
      date: formatDate(item.timestamp || item.milliseconds),
    })).join('\n\n');
  }

  const byName = beautifulTaskNumbers.totalInfoByName || beautifulTaskNumbers;
  return Object.entries(byName).map(([author, tasks]) => getTextBlock({
    author,
    tasks: getList(
      tasks,
      (task) => `${task.task || task.taskNumber} on ${formatDate(task.timestamp || task.milliseconds)}`,
    ),
  })).join('\n\n');
}

module.exports = modifyBeautifulTaskNumbers;
