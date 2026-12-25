const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyCompany(company) {
  return keepOnlyTotalInfo(company);
}

module.exports = modifyCompany;
