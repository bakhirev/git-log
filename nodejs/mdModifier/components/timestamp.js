const { template } = require('../formatter');

const TEXT = `
          Weekend payment was {weekendPayment}$. The busiest day had {maxCommits} commits,
          {maxChanges} changes and {maxTasks} tasks. Work by day: {workByDay}.`;

function modify(data) {
  if (!data || typeof data !== 'object' || !Object.keys(data).length) {
    return '';
  }

  const {
    weekendPayment,
    workByDay,
    commitsByTimestampCounter: { max: maxCommits } = {},
    changesByTimestampCounter: { max: maxChanges } = {},
    tasksByTimestampCounter: { max: maxTasks } = {},
  } = data;

  return template({
    weekendPayment,
    maxCommits,
    maxChanges,
    maxTasks,
    workByDay,
  })
    .formatter({
      weekendPayment: Math.ceil,
    })
    .string(TEXT);
}

module.exports = modify;
