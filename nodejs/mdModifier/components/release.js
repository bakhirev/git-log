const {
  getDateForExcel,
  getStringWithCapitalLetter,
} = require('../formatter');

function groupByType(prs = []) {
  return prs.reduce((acc, item) => {
    const type = item.type || '';
    (acc[type] ||= []).push(item);
    return acc;
  }, {});
}

function getTaskDescription(pr, taskById) {
  const taskId = pr.task?.replace(/^#/, '');
  const task = taskById.get(taskId);

  const formattedMessage = pr.message || '';
  let message = formattedMessage.substring(formattedMessage.lastIndexOf(':') + 2)
    .replace(pr.task, '')
    .trim() || task?.description || '';

  const formattedTask = task?.task || taskId;
  message = message.includes('pull request')
    ? (task?.comments || '')
    : message;
  if (!formattedTask && !message) return '';
  const description = getStringWithCapitalLetter(message);
  return `- [${formattedTask}] ${description}`;
}

function getReleaseDescription(prs, taskById) {
  const types = groupByType(prs);
  return Object.keys(types)
    .sort()
    .map((type) => {
      const tasks = types[type]
        .map((pr) => getTaskDescription(pr, taskById))
        .filter(Boolean);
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
      .filter(Boolean);
    const description = getReleaseDescription(prs, taskById);
    return `
## [${release.title}] - ${date}
${description}`;
  }).join('\n');

  return `# Change Log
${list}`;
}

function modify(data, commitsJson) {
  if (!data?.length) return '';
  const prById = new Map(commitsJson.pr.map((item) => [item.prId, item]));
  const taskById = new Map(commitsJson.tasks.map((item) => [item.task, item]));
  return getChangeLogString(data, prById, taskById);
}

module.exports = modify;
