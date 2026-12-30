const {
  getItems,
  getDateForExcel,
  getStringWithCapitalLetter,
} = require('../formatter');

function groupByType(prs) {
  return prs.reduce((acc, item) => {
    const type = item.type || '';
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(item);
    return acc;
  }, {});
}

function getLookup(value, key) {
  if (!value) return new Map();
  if (value instanceof Map) return value;
  if (value.totalInfoByName instanceof Map) return value.totalInfoByName;
  if (value.totalInfoByName && typeof value.totalInfoByName === 'object') {
    return new Map(Object.entries(value.totalInfoByName));
  }

  const map = new Map();
  getItems(value).forEach((item) => {
    if (item && item[key] != null) {
      map.set(item[key], item);
      map.set(String(item[key]), item);
    }
  });
  return map;
}

function getFromLookup(map, key) {
  if (key == null || key === '') return undefined;
  if (map.has(key)) return map.get(key);
  return map.get(String(key));
}

function getTaskDescription(pr, taskById, prefixForTask) {
  const taskId = pr.task?.[0] === '#'
    ? pr.task.replace('#', '')
    : pr.task;
  const task = getFromLookup(taskById, taskId);

  const formattedMessage = pr.message || '';
  let message = formattedMessage.substring(formattedMessage.lastIndexOf(':') + 2)
    .replace(pr.task, '')
    .trim() || task?.description || '';

  const prefix = prefixForTask || '/';
  const formattedTask = task?.task || taskId;
  message = message.indexOf('pull request') !== -1
    ? (task?.comments || '')
    : message;
  if (!formattedTask && !message) return '';
  return `- [${formattedTask}](${prefix}${formattedTask}) ${getStringWithCapitalLetter(message)}`;
}

function getReleaseDescription(prs, taskById, prefixForTask) {
  const types = groupByType(prs);
  return Object.keys(types)
    .sort()
    .map((type) => {
      const tasks = types[type]
        .map((pr) => getTaskDescription(pr, taskById, prefixForTask))
        .filter((v) => v);
      const formattedTasks = Array.from(new Set(tasks)).join('\n');
      if (!type) return `\n${formattedTasks}`;
      return `\n### ${type}\n${formattedTasks}`;
    }).join('\n');
}

function getChangeLogString(data, commitsJson = {}, prefixForTask) {
  const rows = getItems(data);
  const getPrByName = getLookup(commitsJson.pr, 'prId');
  const taskById = getLookup(commitsJson.tasks, 'task');
  const list = rows.map((release) => {
    const date = getDateForExcel(release.dateMerge);
    const prs = (release.prIds || [])
      .map((prId) => getFromLookup(getPrByName, prId))
      .filter((v) => v);
    const description = getReleaseDescription(prs, taskById, prefixForTask);
    return `
## [${release.title}] - ${date}
${description}`;
  }).join('\n');

  return `# Change Log
${list}`;
}

function modifyRelease(data, commitsJson) {
  if (!getItems(data).length) return '';
  return getChangeLogString(data, commitsJson);
}

module.exports = modifyRelease;
