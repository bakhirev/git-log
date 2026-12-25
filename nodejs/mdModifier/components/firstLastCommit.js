const { getTextBlock, formatDate } = require('../formatter');

function modifyFirstLastCommit(firstLastCommit) {
  if (!firstLastCommit || typeof firstLastCommit !== 'object') {
    return '';
  }

  const firstCommit = firstLastCommit.minData || firstLastCommit.firstCommit;
  const lastCommit = firstLastCommit.maxData || firstLastCommit.lastCommit;
  if (!firstCommit && !lastCommit && firstLastCommit.min == null && firstLastCommit.max == null) {
    return '';
  }

  return getTextBlock({
    'first commit': formatDate(firstCommit?.timestamp || firstLastCommit.min),
    'first author': firstCommit?.author,
    'first message': firstCommit?.message || firstCommit?.text,
    'last commit': formatDate(lastCommit?.timestamp || firstLastCommit.max),
    'last author': lastCommit?.author,
    'last message': lastCommit?.message || lastCommit?.text,
  });
}

module.exports = modifyFirstLastCommit;
