const toMarkdown = require('../toMarkdown');

function modifyService(service) {
  return toMarkdown(service);
}

module.exports = modifyService;
