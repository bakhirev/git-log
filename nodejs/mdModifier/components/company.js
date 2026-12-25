const toMarkdown = require('../toMarkdown');

function modifyCompany(company) {
  return toMarkdown(company);
}

module.exports = modifyCompany;
