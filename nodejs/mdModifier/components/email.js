const toMarkdown = require('../toMarkdown');

function modifyEmail(email) {
  return toMarkdown(email);
}

module.exports = modifyEmail;
