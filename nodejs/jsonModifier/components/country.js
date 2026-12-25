const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyCountry(country) {
  return keepOnlyTotalInfo(country);
}

module.exports = modifyCountry;
