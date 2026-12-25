const { getTextBlock, getList, formatDate, getItems } = require('../formatter');

function modifyTaskNumbersDate(taskNumbersDate) {
  const items = getItems(taskNumbersDate);
  if (items.length) {
    return items.map((item) => getTextBlock({
      'task code': item.taskCode,
      tasks: getList(
        item.taskNumbers,
        (task) => `${task.task}: ${formatDate(task.milliseconds)}`,
      ),
    })).join('\n\n');
  }

  if (!taskNumbersDate || typeof taskNumbersDate !== 'object') {
    return '';
  }

  return Object.values(taskNumbersDate).map((item) => getTextBlock({
    'task code': item.taskCode,
    tasks: getList(
      item.taskNumbers,
      (task) => `${task.task}: ${formatDate(task.milliseconds)}`,
    ),
  })).join('\n\n');
}

module.exports = modifyTaskNumbersDate;
