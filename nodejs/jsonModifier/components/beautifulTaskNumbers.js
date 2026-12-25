const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyBeautifulTaskNumbers(beautifulTaskNumbers) {
  return keepOnlyTotalInfo(beautifulTaskNumbers);
}

module.exports = modifyBeautifulTaskNumbers;
