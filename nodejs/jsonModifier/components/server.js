const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyServer(server) {
  return keepOnlyTotalInfo(server);
}

module.exports = modifyServer;
