const toMarkdown = require('../toMarkdown');

function modifyServer(server) {
  return toMarkdown(server);
}

module.exports = modifyServer;
