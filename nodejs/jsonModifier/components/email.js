const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyEmail(email) {
  return keepOnlyTotalInfo(email);
}

module.exports = modifyEmail;
