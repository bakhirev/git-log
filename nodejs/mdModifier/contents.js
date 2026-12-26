const TABLE_OF_CONTENTS = {
  statisticsByCommits: {
    firstLastCommit: '',
    author: '',
    company: '',
    country: '',
    team: '',
    scope: '',
    type: '',
    timestamp: '',
    month: '',
    week: '',
    beautifulTaskNumbers: '',
    pr: '',
    tasks: '',
    release: '',
    scoring: '',
    taskCodes: '',
    taskNumbersDate: '',
    absence: '',
    server: '',
    service: '',
    email: '',
  },
  statisticsByFiles: {
    files: '',
    extension: '',
    type: '',
    tree: '',
    removedTree: '',
    refactor: '',
  },
};

function formatEntry(key, value) {
  return value ? `${key}: ${value}` : `${key}:`;
}

function renderTableOfContents(contents = TABLE_OF_CONTENTS) {
  const lines = ['## Contents', ''];

  Object.entries(contents).forEach(([section, items]) => {
    lines.push(`### ${section}`, '');

    if (items && typeof items === 'object' && !Array.isArray(items)) {
      Object.entries(items).forEach(([key, value]) => {
        lines.push(formatEntry(key, value));
      });
    } else {
      lines.push(formatEntry(section, items));
    }

    lines.push('');
  });

  return lines.join('\n').trim();
}

module.exports = renderTableOfContents;
module.exports.TABLE_OF_CONTENTS = TABLE_OF_CONTENTS;
