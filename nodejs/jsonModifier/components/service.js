const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyService(service) {
  return keepOnlyTotalInfo(service);
}

module.exports = modifyService;
