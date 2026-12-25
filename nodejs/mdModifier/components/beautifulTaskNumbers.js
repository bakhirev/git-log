const toMarkdown = require('../toMarkdown');

function modifyBeautifulTaskNumbers(beautifulTaskNumbers) {
  return toMarkdown(beautifulTaskNumbers);
}

module.exports = modifyBeautifulTaskNumbers;
