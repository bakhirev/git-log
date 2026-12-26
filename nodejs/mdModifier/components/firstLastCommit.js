const { template, formatDate } = require('../formatter');

const TEXT = `
          The first commit was sent by {firstAuthor} on {firstCommit}: {firstMessage}.
          The last commit was sent by {lastAuthor} on {lastCommit}: {lastMessage}.`;

function modifyFirstLastCommit(firstLastCommit) {
  if (!firstLastCommit || typeof firstLastCommit !== 'object') {
    return '';
  }

  const firstCommit = firstLastCommit.minData || firstLastCommit.firstCommit;
  const lastCommit = firstLastCommit.maxData || firstLastCommit.lastCommit;
  if (!firstCommit && !lastCommit && firstLastCommit.min == null && firstLastCommit.max == null) {
    return '';
  }

  return template({
    firstCommit: formatDate(firstCommit?.timestamp || firstLastCommit.min),
    firstAuthor: firstCommit?.author,
    firstMessage: firstCommit?.message || firstCommit?.text,
    lastCommit: formatDate(lastCommit?.timestamp || firstLastCommit.max),
    lastAuthor: lastCommit?.author,
    lastMessage: lastCommit?.message || lastCommit?.text,
  }).string(TEXT);
}

module.exports = modifyFirstLastCommit;
