const { getTextBlock, getList, formatDate, getItems } = require('../formatter');

function modifyServer(server) {
  return getItems(server).map((item) => getTextBlock({
    domain: item.domain,
    period: `${formatDate(item.from)} — ${formatDate(item.to)}`,
    servers: getList(
      item.children,
      (child) => `${child.url || child.hostname}: ${child.commits} commits (${formatDate(child.from)} — ${formatDate(child.to)})`,
    ),
  })).join('\n\n');
}

module.exports = modifyServer;
