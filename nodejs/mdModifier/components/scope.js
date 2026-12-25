const toMarkdown = require('../toMarkdown');

function modifyScope(scope) {
  return toMarkdown(scope);
}

module.exports = modifyScope;
