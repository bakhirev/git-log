const {
  getDateForExcel,
  getStringWithCapitalLetter,
} = require('../formatter');

function groupByType(prs) {
  return (prs || []).reduce((acc, item) => {
    const type = item.type || '';
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(item);
    return acc;
  }, {});
}

function getTaskDescription(pr, taskById) {
  const taskId = pr.task?.[0] === '#'
    ? pr.task.replace('#', '')
    : pr.task;
  const task = taskById.get(taskId);

  const formattedMessage = pr.message || '';
  let message = formattedMessage.substring(formattedMessage.lastIndexOf(':') + 2)
    .replace(pr.task, '')
    .trim() || task?.description || '';

  const formattedTask = task?.task || taskId;
  message = message.indexOf('pull request') !== -1
    ? (task?.comments || '')
    : message;
  if (!formattedTask && !message) return '';
  const description = getStringWithCapitalLetter(message);
  return `- [${formattedTask}] ${description}`;
}

function getReleaseDescription(prs, taskById) {
  const types = groupByType(prs);
  return  Object.keys(types)
    .sort()
    .map((type) => {
      const tasks = types[type]
        .map((pr) => getTaskDescription(pr, taskById))
        .filter((v) => v);
      const formattedTasks = Array.from(new Set(tasks)).join('\n');
      if (!type) return `\n${formattedTasks}`;
      return `\n### ${type}\n${formattedTasks}`;
    }).join('\n');
}

function getChangeLogString(rows, prById, taskById) {
  const list = rows.map((release) => {
    const date = getDateForExcel(release.dateMerge);
    const prs = release.prIds
      .map((prId) => prById.get(prId))
      .filter((v) => v);
    const description = getReleaseDescription(prs, taskById);
    return `
## [${release.title}] - ${date}
${description}`;
  }).join('\n');

  return `# Change Log
${list}`;
}

function modifyRelease(data, commitsJson) {
  if (!data?.length) return '';
  const prById = commitsJson.pr.reduce((acc, item) => {
    acc.set(item.prId, item);
    return acc;
  }, new Map());
  const taskById = commitsJson.tasks.reduce((acc, item) => {
    acc.set(item.task, item);
    return acc;
  }, new Map());
  return getChangeLogString(data, prById, taskById);
}

module.exports = modifyRelease;
