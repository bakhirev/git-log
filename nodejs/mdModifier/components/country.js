const toMarkdown = require('../toMarkdown');

function modifyCountry(country) {
  return toMarkdown(country);
}

module.exports = modifyCountry;
