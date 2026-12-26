const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          Domain {domain} was used from {from} to {to}. Servers: {servers}.`;

function modifyServer(data) {
  return getItems(data).map((item) => {
    const servers = template((item.children || []).map((child) => ({
      ...child,
      url: child.url || child.hostname,
    })))
      .formatter({
        from: formatDate,
        to: formatDate,
      })
      .string(`{url}: {commits} commits (from {from} to {to})`);

    return template({
      ...item,
      from: formatDate(item.from),
      to: formatDate(item.to),
      servers,
    }).string(TEXT);
  }).join('\n');
}

module.exports = modifyServer;
