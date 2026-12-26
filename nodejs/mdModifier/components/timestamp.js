const { template } = require('../formatter');

const TEXT = `
          Weekend payment was {weekendPayment}$. The busiest day had {maxCommits} commits,
          {maxChanges} changes and {maxTasks} tasks. Work by day: {workByDay}.`;

function modifyTimestamp(data) {
  if (!data || typeof data !== 'object' || !Object.keys(data).length) {
    return '';
  }

  const commitsCounter = data.commitsByTimestampCounter || {};
  const changesCounter = data.changesByTimestampCounter || {};
  const tasksCounter = data.tasksByTimestampCounter || {};

  return template({
    weekendPayment: data.weekendPayment,
    maxCommits: commitsCounter.max,
    maxChanges: changesCounter.max,
    maxTasks: tasksCounter.max,
    workByDay: data.workByDay,
  })
    .formatter({
      weekendPayment: Math.ceil,
    })
    .string(TEXT);
}

module.exports = modifyTimestamp;
