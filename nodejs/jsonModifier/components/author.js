const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyAuthor(author) {
  return keepOnlyTotalInfo(author);
}

module.exports = modifyAuthor;
