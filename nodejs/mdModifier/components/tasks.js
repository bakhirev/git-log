const { template, getItems } = require('../formatter');

const TEXT = `
          {task} [{types}] [{scope}] - {description}. Pull requests: {prIds}. Release: {releaseIds}.`;

function modifyTasks(data) {
  return getItems(data).map((item) => template({
    ...item,
    types: item.types?.length ? item.types : undefined,
    scope: item.scope?.length ? item.scope : undefined,
    prIds: item.prIds?.length ? item.prIds : undefined,
    releaseIds: item.releaseIds?.length ? item.releaseIds : undefined,
  }).string(TEXT)).join('\n');
}

module.exports = modifyTasks;
