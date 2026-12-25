const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyScope(scope) {
  return keepOnlyTotalInfo(scope);
}

module.exports = modifyScope;
