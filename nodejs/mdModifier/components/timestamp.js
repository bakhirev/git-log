const { getTextBlock } = require('../formatter');

function modifyTimestamp(timestamp) {
  if (!timestamp || typeof timestamp !== 'object' || !Object.keys(timestamp).length) {
    return '';
  }

  const commitsCounter = timestamp.commitsByTimestampCounter || {};
  const changesCounter = timestamp.changesByTimestampCounter || {};
  const tasksCounter = timestamp.tasksByTimestampCounter || {};

  return getTextBlock({
    'weekend payment': timestamp.weekendPayment,
    'max commits in day': commitsCounter.max,
    'max changes in day': changesCounter.max,
    'max tasks in day': tasksCounter.max,
    'work by day': timestamp.workByDay,
  });
}

module.exports = modifyTimestamp;
